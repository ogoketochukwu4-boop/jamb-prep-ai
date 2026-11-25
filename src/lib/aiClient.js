// Authenticated client for the Supabase Edge AI functions.
// The SDK and the network request are only touched when a signed-in candidate
// actually asks for AI output, so the offline app stays lightweight.
import {
  SUPABASE_FUNCTIONS_KEY,
  SUPABASE_URL,
  cloudConfigured,
  getSupabase,
} from './cloud.js'
import { FULL_TOPIC_MAP } from '../data/fullSyllabus.js'

const PLAN_KEY = 'jamb.ai.plan.v1'
const LESSON_PREFIX = 'jamb.ai.lesson.v1:'

export class AiError extends Error {
  constructor(message, { status = 0, code = '' } = {}) {
    super(message)
    this.name = 'AiError'
    this.status = status
    this.code = code
  }
}

function translateError(message, status) {
  const text = String(message || '')
  if (status === 401 || status === 403) {
    return 'Sign in to use AI features. Your account keeps AI calls authenticated.'
  }
  if (/402|credits|max_tokens/i.test(text)) {
    return 'The AI provider is out of credits for this key. Add credits or change AI_MODEL, then try again.'
  }
  if (/rate limit|429/i.test(text)) {
    return 'The AI provider is rate-limiting requests. Wait a minute and try again.'
  }
  if (/moderation/i.test(text)) {
    return text
  }
  if (status === 502 || status === 503 || status === 504) {
    return text || 'The AI service is temporarily unavailable. Try again shortly.'
  }
  return text || 'The AI request failed.'
}

export async function getAiSession() {
  if (!cloudConfigured) return null
  const supabase = await getSupabase()
  if (!supabase) return null
  const { data, error } = await supabase.auth.getSession()
  if (error) return null
  return data.session || null
}

export async function isSignedIn() {
  return Boolean(await getAiSession())
}

async function callAi(functionName, body = {}, { timeoutMs = 150000 } = {}) {
  if (!cloudConfigured) {
    throw new AiError(
      'AI is unavailable in this build. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
    )
  }

  const session = await getAiSession()
  if (!session?.access_token) {
    throw new AiError('Sign in to use AI features.', { status: 401 })
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetch(
      `${SUPABASE_URL}/functions/v1/${functionName}`,
      {
        method: 'POST',
        headers: {
          apikey: SUPABASE_FUNCTIONS_KEY,
          Authorization: `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      },
    )

    const text = await response.text()
    let payload = null
    try {
      payload = text ? JSON.parse(text) : null
    } catch {
      payload = null
    }

    if (!response.ok) {
      const raw = payload?.error || payload?.message || text
      throw new AiError(translateError(raw, response.status), {
        status: response.status,
        code: payload?.code || '',
      })
    }

    if (!payload) {
      throw new AiError('The AI service returned an empty response.')
    }

    return payload
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new AiError(
        'The AI took too long to answer. Try again, or generate fewer questions.',
      )
    }
    if (error instanceof AiError) throw error
    throw new AiError(
      'Could not reach the AI service. Check your connection and try again.',
    )
  } finally {
    clearTimeout(timer)
  }
}

export function runDiagnosis() {
  return callAi('analyze-knowledge', {})
}

export function generateLesson(topicId, { force = false } = {}) {
  return callAi('teach-topic', { topicId, refresh: force || undefined }, {
    timeoutMs: 120000,
  })
}

export function generatePlan({ startDate, dailyMinutes } = {}) {
  const body = {}
  if (startDate) body.startDate = String(startDate).slice(0, 10)
  if (dailyMinutes) {
    body.dailyMinutes = Math.min(720, Math.max(30, Math.round(dailyMinutes)))
  }
  return callAi('generate-study-plan', body, { timeoutMs: 180000 })
}

export function generateQuestions({ topicId, count = 6, difficulty = 'hard' }) {
  return callAi(
    'generate-questions',
    { topicId, count, difficulty },
    { timeoutMs: 180000 },
  )
}

/** Converts the AI plan response into the shape the planner screen renders. */
export function toPlanWeeks(plan, startDate) {
  const base = startDate ? new Date(`${String(startDate).slice(0, 10)}T00:00:00Z`) : new Date()
  const start = Number.isNaN(base.getTime()) ? new Date() : base

  return (plan?.weeks || []).map((week) => ({
    weekNumber: week.weekNumber,
    title: `Week ${week.weekNumber}: ${week.focus || 'Study block'}`,
    focus: week.focus,
    days: (week.days || []).map((day) => {
      const date = new Date(start)
      date.setUTCDate(date.getUTCDate() + (day.dayNumber || 1) - 1)
      const dateStr = date.toISOString().slice(0, 10)
      const dayName = date.toLocaleDateString('en-NG', {
        weekday: 'long',
        timeZone: 'UTC',
      })

      return {
        dayNumber: day.dayNumber,
        dayName,
        dateStr,
        sessions: (day.sessions || []).map((session) => {
          const topic = session.topicId ? FULL_TOPIC_MAP[session.topicId] : null
          const isMock = session.sessionType === 'mock_exam'
          return {
            ...session,
            // Prefix so AI-plan completions never collide with the local plan.
            id: `ai-${session.clientKey || `${day.dayNumber}-${session.topicId || session.subjectId}`}`,
            dateStr,
            dayName,
            topicTitle: isMock
              ? 'Full-length CBT mock examination'
              : topic?.title || 'Scheduled review',
            targetQuestions: isMock ? 180 : 20,
            learningObjectives: session.objectives || [],
          }
        }),
      }
    }),
  }))
}

export function loadCachedPlan(userId) {
  if (typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(`${PLAN_KEY}:${userId || 'guest'}`)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function saveCachedPlan(plan, meta = {}, userId) {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(
      `${PLAN_KEY}:${userId || 'guest'}`,
      JSON.stringify({ plan, cachedAt: Date.now(), ...meta }),
    )
  } catch {
    // Storage full: the plan still renders for this session.
  }
}

export function loadCachedLesson(topicId, userId) {
  if (typeof localStorage === 'undefined' || !topicId) return null
  try {
    const raw = localStorage.getItem(`${LESSON_PREFIX}${userId || 'guest'}:${topicId}`)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function saveCachedLesson(topicId, lesson, userId) {
  if (typeof localStorage === 'undefined' || !topicId) return
  try {
    localStorage.setItem(
      `${LESSON_PREFIX}${userId || 'guest'}:${topicId}`,
      JSON.stringify(lesson),
    )
  } catch {
    // Ignore quota errors; the lesson stays visible in memory.
  }
}
