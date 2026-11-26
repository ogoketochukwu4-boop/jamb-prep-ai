// Learning-resource loader for the topic screen.
//
// Two layers, merged at render time:
//   curated  — hand-written links (lessonsData.js) and reviewed DB rows
//   generated — static platform search links (src/data/resourceLinks.js)
//
// The static layer is bundled, so resources never disappear when the device is
// offline or Supabase is unreachable. DB rows are an enhancement, not a
// dependency: every failure returns [] and the UI keeps rendering.

import { cloudConfigured, getSupabase } from './cloud.js'
import { RESOURCE_LINKS } from '../data/resourceLinks.js'

const CACHE_PREFIX = 'cram:resources:v1:'
const CACHE_TTL_MS = 24 * 60 * 60 * 1000
export const MAX_RESOURCES = 6

const memoryCache = new Map()

export const RESOURCE_TYPE_LABELS = {
  youtube: 'Video',
  article: 'Article',
  interactive_simulation: 'Simulation',
  textbook_reference: 'Textbook',
  official: 'Official',
  interactive: 'Interactive',
  video: 'Video',
  pdf: 'PDF',
  audio: 'Audio',
}

export function resourceTypeLabel(type) {
  return RESOURCE_TYPE_LABELS[type] || 'Resource'
}

// Static generated links. Always available, never async.
export function staticResources(topicId) {
  return RESOURCE_LINKS[topicId] || []
}

// Normalise a URL for de-duplication: drop tracking params, the fragment, a
// trailing slash, and the `www.` prefix. Returns '' for anything unusable.
function normaliseUrl(url) {
  if (!url) return ''
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return ''
    parsed.hash = ''
    for (const key of [...parsed.searchParams.keys()]) {
      if (/^(utm_|fbclid$|gclid$)/i.test(key)) parsed.searchParams.delete(key)
    }
    const host = parsed.hostname.replace(/^www\./, '')
    const path = parsed.pathname.replace(/\/+$/, '')
    return `${host}${path}${parsed.search}`
  } catch {
    return ''
  }
}

function readStored(topicId) {
  if (typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${topicId}`)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || Date.now() - parsed.at > CACHE_TTL_MS) {
      localStorage.removeItem(`${CACHE_PREFIX}${topicId}`)
      return null
    }
    return Array.isArray(parsed.rows) ? parsed.rows : null
  } catch {
    return null
  }
}

function writeStored(topicId, rows) {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(
      `${CACHE_PREFIX}${topicId}`,
      JSON.stringify({ at: Date.now(), rows }),
    )
  } catch {
    // Quota or private mode — the memory cache still works.
  }
}

function mapCloudRow(row) {
  return {
    id: row.id,
    title: row.title,
    url: row.url,
    type: row.resource_type,
    provider: row.provider || 'CramNaija library',
    source: row.provider || 'CramNaija library',
    durationMinutes: row.duration_minutes,
    layer: row.is_verified ? 'curated' : 'unverified',
  }
}

// Reviewed rows from the learning_resources table. Resolves to [] on any
// problem so callers can always merge without a try/catch.
export async function loadCloudResources(topicId) {
  if (!cloudConfigured || !topicId) return []

  if (memoryCache.has(topicId)) return memoryCache.get(topicId)
  const stored = readStored(topicId)
  if (stored) {
    memoryCache.set(topicId, stored)
    return stored
  }

  try {
    const supabase = await getSupabase()
    if (!supabase) return []
    const { data, error } = await supabase
      .from('learning_resources')
      .select('id,title,resource_type,url,duration_minutes,is_verified,provider')
      .eq('topic_id', topicId)
      .order('is_verified', { ascending: false })
    if (error) return []

    const rows = (data || []).filter((row) => row && row.url).map(mapCloudRow)
    memoryCache.set(topicId, rows)
    writeStored(topicId, rows)
    return rows
  } catch {
    return []
  }
}

function withLayer(row, layer) {
  if (!row || !row.url) return null
  const provider =
    row.provider || row.source || normaliseUrl(row.url).split('/')[0] || 'External'
  return {
    ...row,
    provider,
    source: row.source || provider,
    layer: row.layer || layer,
  }
}

// Priority: curated (local + DB) before generated search links. De-duplicated
// by normalised URL and capped so the topic screen stays scannable.
export function mergeResources({ curated = [], cloud = [], generated = [] } = {}) {
  const seen = new Set()
  const merged = []

  const push = (row, layer) => {
    const candidate = withLayer(row, layer)
    if (!candidate) return
    const key = normaliseUrl(candidate.url)
    if (!key || seen.has(key)) return
    seen.add(key)
    merged.push(candidate)
  }

  for (const row of curated) push(row, 'curated')
  for (const row of cloud) push(row, 'curated')
  for (const row of generated) push(row, 'generated')

  return merged.slice(0, MAX_RESOURCES)
}

// Warm the cache before the student taps a topic. Fire-and-forget by design.
export function prefetchResources(topicId) {
  if (!cloudConfigured || !topicId || memoryCache.has(topicId)) return
  loadCloudResources(topicId).catch(() => {})
}
