import { createClient } from 'npm:@supabase/supabase-js@2'
import { HttpError } from './http.ts'

export type AiProvider = 'openai' | 'anthropic' | 'gemini' | 'openrouter'

export interface AiResult {
  data: unknown
  provider: AiProvider
  model: string
  rawText: string
}

const DEFAULT_MODELS: Record<AiProvider, string> = {
  openai: 'gpt-4.1',
  anthropic: 'claude-sonnet-4-5',
  gemini: 'gemini-2.5-pro',
  // Works on OpenRouter's free tier. Override with AI_MODEL once paid credits
  // are available, e.g. openai/gpt-4.1 or anthropic/claude-sonnet-4.6.
  openrouter: 'nvidia/nemotron-3.5-lightning:free',
}

const SECRET_NAMES: Record<AiProvider, string> = {
  openai: 'openai_api_key',
  anthropic: 'anthropic_api_key',
  gemini: 'gemini_api_key',
  openrouter: 'openrouter_api_key',
}

const secretCache = new Map<string, string>()

function resolveProvider(): AiProvider {
  const value = (Deno.env.get('AI_PROVIDER') || 'openrouter').toLowerCase()
  if (!(value in DEFAULT_MODELS)) {
    throw new HttpError(
      500,
      `Unsupported AI_PROVIDER "${value}". Use openai, anthropic, gemini, or openrouter.`,
    )
  }
  return value as AiProvider
}

/**
 * Provider keys may come from edge-function secrets or from Supabase Vault.
 * Vault is read through a service-role-only RPC, so keys never reach the client.
 */
async function resolveKey(provider: AiProvider): Promise<string> {
  const envName = `${provider.toUpperCase()}_API_KEY`
  const fromEnv = Deno.env.get(envName)
  if (fromEnv) return fromEnv

  const secretName = SECRET_NAMES[provider]
  const cached = secretCache.get(secretName)
  if (cached) return cached

  const url = Deno.env.get('SUPABASE_URL')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (url && serviceRoleKey) {
    const admin = createClient(url, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    const { data, error } = await admin.rpc('get_ai_secret', { p_name: secretName })
    if (!error && typeof data === 'string' && data.length > 0) {
      secretCache.set(secretName, data)
      return data
    }
  }

  throw new HttpError(
    503,
    `AI provider "${provider}" is not configured. Set the ${envName} secret or store "${secretName}" in Vault.`,
  )
}

function errorText(text: string): string {
  return text.replace(/\s+/g, ' ').slice(0, 500)
}

async function postJson(
  url: string,
  headers: Record<string, string>,
  body: unknown,
  timeoutOverrideMs?: number,
): Promise<unknown> {
  // Never let a stalled provider hold the edge function open indefinitely.
  const timeoutMs =
    timeoutOverrideMs ?? Number(Deno.env.get('AI_TIMEOUT_MS') || 100000)
  let response: Response
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    })
  } catch (error) {
    const name = (error as { name?: string })?.name || ''
    if (name === 'TimeoutError' || name === 'AbortError') {
      throw new HttpError(
        504,
        `AI provider timed out after ${Math.round(timeoutMs / 1000)}s. Try again or use a faster model.`,
      )
    }
    throw new HttpError(
      502,
      `Could not reach the AI provider: ${error instanceof Error ? error.message : 'network error'}`,
    )
  }

  if (!response.ok) {
    const text = await response.text()
    throw new HttpError(502, `AI provider returned ${response.status}: ${errorText(text)}`)
  }
  return await response.json()
}

function openAiCompatible(
  baseUrl: string,
  apiKey: string,
  model: string,
  system: string,
  user: string,
  temperature: number,
  options: {
    maxTokens?: number
    jsonMode?: boolean
    headers?: Record<string, string>
    timeoutMs?: number
    reasoning?: Record<string, unknown>
  } = {},
): Promise<unknown> {
  const body: Record<string, unknown> = {
    model,
    temperature,
    max_tokens: options.maxTokens ?? 4096,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
  }
  if (options.jsonMode !== false) {
    body.response_format = { type: 'json_object' }
  }
  if (options.reasoning) {
    body.reasoning = options.reasoning
  }

  return postJson(
    `${baseUrl.replace(/\/$/, '')}/chat/completions`,
    { Authorization: `Bearer ${apiKey}`, ...(options.headers || {}) },
    body,
    options.timeoutMs,
  )
}

function contentFromOpenAi(body: unknown): string {
  const value = body as { choices?: Array<{ message?: { content?: string } }> }
  const content = value.choices?.[0]?.message?.content
  if (!content) throw new HttpError(502, 'AI provider returned an empty response')
  return content
}

/** Extracts the first valid JSON value from a model response. */
export function extractJson(text: string): unknown {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim()

  try {
    return JSON.parse(cleaned)
  } catch {
    // fall through to brace scanning
  }

  const start = cleaned.search(/[[{]/)
  if (start === -1) throw new HttpError(502, 'AI response did not contain JSON')

  for (let end = cleaned.length; end > start; end -= 1) {
    const candidate = cleaned.slice(start, end)
    if (!/[\]}]$/.test(candidate)) continue
    try {
      return JSON.parse(candidate)
    } catch {
      // keep shrinking
    }
  }

  throw new HttpError(502, 'AI response contained malformed JSON')
}

export async function generateJson(options: {
  system: string
  user: string
  temperature?: number
  maxTokens?: number
  /** Override the model, e.g. a faster model for long structured outputs. */
  model?: string
  /** Per-provider-call timeout, so a model fallback stays within the wall clock. */
  timeoutMs?: number
  /** Override the reasoning config, e.g. disable reasoning for JSON output. */
  reasoning?: Record<string, unknown>
}): Promise<AiResult> {
  const provider = resolveProvider()
  const model =
    options.model || Deno.env.get('AI_MODEL') || DEFAULT_MODELS[provider]
  const temperature = options.temperature ?? 0.2
  let rawText = ''

  if (provider === 'openrouter') {
    const key = await resolveKey(provider)
    const configuredFallbacks = (
      Deno.env.get('AI_FALLBACK_MODELS') ||
      'particle-ai/particle-1:free'
    )
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean)
    const candidates = [...new Set([model, ...configuredFallbacks])].slice(0, 2)
    // Free reasoning models burn their whole token budget on hidden chain of
    // thought and return empty content. Suppressing reasoning by default
    // keeps JSON-producing calls fast and complete.
    const reasoning = options.reasoning ?? { enabled: false, effort: 'none' }

    let lastError: unknown = null
    for (const candidate of candidates) {
      try {
        const body = await openAiCompatible(
          'https://openrouter.ai/api/v1',
          key,
          candidate,
          options.system,
          options.user,
          temperature,
          {
            maxTokens: options.maxTokens ?? 4096,
            jsonMode: false,
            timeoutMs: options.timeoutMs,
            reasoning,
            headers: {
              'HTTP-Referer': Deno.env.get('APP_URL') || 'https://jamb-prep.ai',
              'X-Title': 'JAMB Prep AI',
            },
          },
        )
        const text = contentFromOpenAi(body)
        // Parse inside the loop: a truncated or malformed answer from one
        // model should try the fallback rather than fail the request.
        const data = extractJson(text)
        return { data, provider, model: candidate, rawText: text }
      } catch (error) {
        lastError = error
        console.error(
          `OpenRouter model ${candidate} failed:`,
          error instanceof Error ? error.message : error,
        )
      }
    }

    throw lastError instanceof Error
      ? lastError
      : new HttpError(502, 'All configured AI models failed.')
  }

  if (provider === 'openai') {
    const key = await resolveKey(provider)
    const body = await openAiCompatible(
      Deno.env.get('OPENAI_BASE_URL') || 'https://api.openai.com/v1',
      key,
      model,
      options.system,
      options.user,
      temperature,
      { maxTokens: options.maxTokens, timeoutMs: options.timeoutMs },
    )
    rawText = contentFromOpenAi(body)
  } else if (provider === 'anthropic') {
    const key = await resolveKey(provider)
    const body = await postJson(
      'https://api.anthropic.com/v1/messages',
      { 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      {
        model,
        max_tokens: Number(Deno.env.get('AI_MAX_TOKENS') || 8192),
        temperature,
        system: options.system,
        messages: [{ role: 'user', content: options.user }],
      },
      options.timeoutMs,
    )
    const value = body as { content?: Array<{ type?: string; text?: string }> }
    rawText = (value.content || [])
      .filter((part) => part.type === 'text' && part.text)
      .map((part) => part.text)
      .join('')
    if (!rawText) throw new HttpError(502, 'AI provider returned an empty response')
  } else {
    const key = await resolveKey(provider)
    const body = await postJson(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
      {},
      {
        systemInstruction: { parts: [{ text: options.system }] },
        contents: [{ role: 'user', parts: [{ text: options.user }] }],
        generationConfig: { temperature, responseMimeType: 'application/json' },
      },
      options.timeoutMs,
    )
    const value = body as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
    }
    rawText = (value.candidates?.[0]?.content?.parts || [])
      .map((part) => part.text || '')
      .join('')
    if (!rawText) throw new HttpError(502, 'AI provider returned an empty response')
  }

  return { data: extractJson(rawText), provider, model, rawText }
}

export async function aiStatus() {
  const provider = resolveProvider()
  let configured = false
  try {
    await resolveKey(provider)
    configured = true
  } catch {
    configured = false
  }
  return {
    provider,
    model: Deno.env.get('AI_MODEL') || DEFAULT_MODELS[provider],
    configured,
  }
}
