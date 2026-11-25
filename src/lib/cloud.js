const env = import.meta.env || {}
export const SUPABASE_URL = env.VITE_SUPABASE_URL || ''
export const SUPABASE_KEY =
  env.VITE_SUPABASE_ANON_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY || ''
// The Functions gateway historically required a JWT in the apikey header. A
// publishable key is not a JWT, so allow a dedicated key for edge functions.
export const SUPABASE_FUNCTIONS_KEY =
  env.VITE_SUPABASE_FUNCTIONS_KEY || SUPABASE_KEY

export const cloudConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY)

let client = null
let clientPromise = null

/**
 * The Supabase SDK is loaded on demand. Offline-only candidates never pay for
 * it, which matters on low-end Android devices and metered data.
 */
export async function getSupabase() {
  if (!cloudConfigured) return null
  if (client) return client
  if (!clientPromise) {
    clientPromise = import('@supabase/supabase-js')
      .then(({ createClient }) => {
        client = createClient(SUPABASE_URL, SUPABASE_KEY, {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
          },
        })
        return client
      })
      .catch((error) => {
        clientPromise = null
        throw error
      })
  }
  return clientPromise
}

function friendly(error, fallback) {
  const message = error?.message || fallback
  if (/invalid login credentials/i.test(message)) {
    return new Error('Email or password is incorrect.')
  }
  if (/email not confirmed/i.test(message)) {
    return new Error('Confirm your email first, then sign in.')
  }
  if (/user already registered/i.test(message)) {
    return new Error('That email is already registered. Sign in instead.')
  }
  if (/password should be at least/i.test(message)) {
    return new Error('Password must be at least 6 characters.')
  }
  return new Error(message)
}

export async function getCurrentSession() {
  const supabase = await getSupabase()
  if (!supabase) return null
  const { data, error } = await supabase.auth.getSession()
  if (error) throw friendly(error, 'Could not read your session.')
  return data.session
}

export async function onAuthChange(callback) {
  const supabase = await getSupabase()
  if (!supabase) return () => {}
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session)
  })
  return () => data.subscription.unsubscribe()
}

export async function signInWithPassword(email, password) {
  const supabase = await getSupabase()
  if (!supabase) throw new Error('Cloud sync is not configured.')
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  })
  if (error) throw friendly(error, 'Sign in failed.')
  return data
}

export async function signUpWithPassword(email, password, fullName) {
  const supabase = await getSupabase()
  if (!supabase) throw new Error('Cloud sync is not configured.')
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { full_name: fullName?.trim() || 'Candidate' },
      emailRedirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
    },
  })
  if (error) throw friendly(error, 'Sign up failed.')
  return data
}

export async function signInWithGoogle() {
  const supabase = await getSupabase()
  if (!supabase) throw new Error('Cloud sync is not configured.')
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
      scopes: 'openid email profile',
    },
  })
  if (error) throw friendly(error, 'Google sign-in failed.')
  return data
}

export async function signOutCloud() {
  const supabase = await getSupabase()
  if (!supabase) return
  const { error } = await supabase.auth.signOut()
  if (error) throw friendly(error, 'Sign out failed.')
}

export async function fetchCloudSnapshot(userId) {
  const supabase = await getSupabase()
  if (!supabase) return null
  const { data, error } = await supabase
    .from('student_snapshots')
    .select('snapshot, client_updated_at, updated_at')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw friendly(error, 'Could not fetch your cloud backup.')
  if (!data) return null
  return {
    snapshot: data.snapshot || null,
    updatedAt: Date.parse(data.client_updated_at) || 0,
    serverUpdatedAt: Date.parse(data.updated_at) || 0,
  }
}

export async function pushCloudSnapshot(userId, snapshot) {
  const supabase = await getSupabase()
  if (!supabase) throw new Error('Cloud sync is not configured.')
  const { error } = await supabase.from('student_snapshots').upsert(
    {
      user_id: userId,
      snapshot,
      client_updated_at: new Date(snapshot.updatedAt || Date.now()).toISOString(),
    },
    { onConflict: 'user_id' },
  )
  if (error) throw friendly(error, 'Could not save your cloud backup.')
}

export async function deleteCloudData(userId) {
  const supabase = await getSupabase()
  if (!supabase) return
  const { error } = await supabase
    .from('student_snapshots')
    .delete()
    .eq('user_id', userId)
  if (error) throw friendly(error, 'Could not delete your cloud backup.')
}

/**
 * Mirrors the candidate's four subjects and topic assessments into Supabase so
 * the authenticated AI functions can read the same data the candidate sees.
 * Safe to call repeatedly; failures throw so screens can report them.
 */
export async function syncStudyContext({ userId, settings, subjectIds, states }) {
  const supabase = await getSupabase()
  if (!supabase) throw new Error('Cloud sync is not configured.')
  if (!userId) throw new Error('Sign in to use AI features.')

  const hours = Number(settings?.dailyStudyHours)
  const profile = {
    id: userId,
    full_name: (settings?.name || 'Candidate').trim() || 'Candidate',
    target_score: Math.min(400, Math.max(0, Number(settings?.targetScore) || 300)),
    target_course: settings?.targetCourse || '',
    target_institution: settings?.targetInstitution || '',
    daily_study_hours: Number.isFinite(hours)
      ? Math.min(16, Math.max(0.5, hours))
      : 2.5,
    exam_date: isoDate(settings?.examDate),
    start_date: isoDate(settings?.startDate),
    onboarded: Boolean(settings?.onboarded),
  }

  const { error: profileError } = await supabase
    .from('profiles')
    .upsert(profile, { onConflict: 'id' })
  if (profileError) throw friendly(profileError, 'Could not sync your profile.')

  const subjects = [...new Set(subjectIds || [])].slice(0, 4)
  if (subjects.length) {
    const { error: subjectError } = await supabase
      .from('student_subjects')
      .upsert(
        subjects.map((subjectId) => ({
          user_id: userId,
          subject_id: subjectId,
          is_compulsory: subjectId === 'english',
        })),
        { onConflict: 'user_id,subject_id' },
      )
    if (subjectError) throw friendly(subjectError, 'Could not sync your subjects.')

    // Remove electives the candidate no longer selected, but never touch rows
    // outside this user's account.
    const keep = subjects.map((id) => `"${id}"`).join(',')
    const { error: staleSubjectError } = await supabase
      .from('student_subjects')
      .delete()
      .eq('user_id', userId)
      .not('subject_id', 'in', `(${keep})`)
    if (staleSubjectError) {
      throw friendly(staleSubjectError, 'Could not clean up old subjects.')
    }
  }

  const rows = Object.values(states || {})
    .filter(
      (state) =>
        state &&
        state.topicId &&
        (state.selfStatus !== 'untriaged' ||
          (Number(state.attempts) || 0) > 0),
    )
    .map((state) => ({
      user_id: userId,
      topic_id: state.topicId,
      status:
        state.selfStatus === 'needs_work' || state.status === 'needs_review'
          ? 'needs_work'
          : state.selfStatus === 'learnt' ||
              state.status === 'learning' ||
              state.status === 'mastered'
            ? 'learnt'
            : 'yet_to_learn',
      self_status: state.selfStatus || null,
      mastery_score:
        Number(state.masteryScore) ||
        (state.status === 'mastered' ? 88 : state.status === 'needs_review' ? 45 : 12),
      verified_mastered: Boolean(state.verifiedMastered),
      attempts: Number(state.attempts) || 0,
      last_score: Number(state.lastScore) || 0,
      total_questions: Number(state.totalQuestions) || 0,
      total_correct: Number(state.totalCorrect) || 0,
      last_studied_at: toIsoTimestamp(state.lastStudiedAt),
      next_review_at: toIsoTimestamp(state.nextReviewAt),
      updated_at: new Date(state.updatedAt || Date.now()).toISOString(),
    }))

  for (let index = 0; index < rows.length; index += 100) {
    const chunk = rows.slice(index, index + 100)
    const { error } = await supabase
      .from('student_assessments')
      .upsert(chunk, { onConflict: 'user_id,topic_id' })
    if (error) throw friendly(error, 'Could not sync your topic assessments.')
  }

  return { subjects: subjects.length, assessments: rows.length }
}

function toIsoTimestamp(value) {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

function isoDate(value) {
  if (!value) return null
  const text = String(value).slice(0, 10)
  return /^\d{4}-\d{2}-\d{2}$/.test(text) ? text : null
}

export function makeSnapshot({ settings, states, sessions, mocks, attempts }) {
  // Stamp the snapshot by the newest real edit, not by "now". A fresh device
  // therefore cannot outrank an existing cloud backup.
  const stamps = [
    settings?.updatedAt,
    ...Object.values(states || {}).map((state) => state?.updatedAt),
    ...(sessions || []).map((session) => stamp(session, ['updatedAt', 'completedAt'])),
    ...(mocks || []).map((mock) =>
      stamp(mock, ['updatedAt', 'recordedAt', 'completedAt', 'startedAt']),
    ),
    ...(attempts || []).map((attempt) => stamp(attempt, ['answeredAt', 'updatedAt'])),
  ].filter((value) => typeof value === 'number' && Number.isFinite(value) && value > 0)

  return {
    version: 1,
    updatedAt: stamps.length ? Math.max(...stamps) : 0,
    settings: settings || {},
    states: states || {},
    sessions: sessions || [],
    mocks: mocks || [],
    attempts: (attempts || []).slice(0, 2000),
  }
}

function stamp(record, fields) {
  for (const field of fields) {
    const value = record?.[field]
    if (typeof value === 'number' && Number.isFinite(value)) return value
    if (typeof value === 'string') {
      const parsed = Date.parse(value)
      if (Number.isFinite(parsed)) return parsed
    }
  }
  return 0
}

function mergeByKey(localList, remoteList, fields) {
  const merged = new Map()
  for (const item of [...(remoteList || []), ...(localList || [])]) {
    if (!item) continue
    const key = item.id
    if (!key) continue
    const existing = merged.get(key)
    if (!existing || stamp(item, fields) >= stamp(existing, fields)) {
      merged.set(key, item)
    }
  }
  return [...merged.values()].sort(
    (a, b) => stamp(b, fields) - stamp(a, fields),
  )
}

function hasLocalData(snapshot) {
  if (!snapshot) return false
  if (snapshot.settings?.onboarded) return true
  if (
    Object.keys(snapshot.states || {}).some((key) => {
      const state = snapshot.states[key]
      return state?.status && state.status !== 'untriaged'
    })
  ) {
    return true
  }
  return (snapshot.sessions?.length || 0) > 0 || (snapshot.mocks?.length || 0) > 0
}

/**
 * Last-write-wins merge per entity. Topic states, sessions and mocks are
 * combined item-by-item; profile settings follow the newer snapshot overall.
 * A fresh device with default settings never overwrites real cloud progress.
 */
export function mergeSnapshots(local, remote) {
  if (!local) return remote
  if (!remote) return local

  const localNewer = (local.updatedAt || 0) >= (remote.updatedAt || 0)
  let settings
  if (hasLocalData(local) !== hasLocalData(remote)) {
    settings = hasLocalData(local) ? local.settings : remote.settings
  } else {
    settings = localNewer ? local.settings : remote.settings
  }

  const states = { ...(remote.states || {}) }
  for (const [topicId, next] of Object.entries(local.states || {})) {
    const existing = states[topicId]
    if (!existing || stamp(next, ['updatedAt']) >= stamp(existing, ['updatedAt'])) {
      states[topicId] = next
    }
  }

  return {
    version: 1,
    updatedAt: Math.max(local.updatedAt || 0, remote.updatedAt || 0),
    settings: settings || remote.settings || local.settings,
    states,
    sessions: mergeByKey(local.sessions, remote.sessions, [
      'updatedAt',
      'completedAt',
      'scheduledDate',
    ]),
    mocks: mergeByKey(local.mocks, remote.mocks, [
      'updatedAt',
      'recordedAt',
      'completedAt',
      'startedAt',
    ]),
    attempts: mergeByKey(local.attempts, remote.attempts, [
      'answeredAt',
      'updatedAt',
    ]).slice(0, 2000),
  }
}
