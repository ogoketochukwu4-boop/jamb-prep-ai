import { idbGet, idbGetAll, idbPut, idbDelete, idbClearAll } from './db.js'
import { emptyTopicState, normalizeTopicState } from './progress.js'
import { DEFAULT_REVISION_INTERVALS, MAX_REVISION_REMINDERS } from './revision.js'

export const SETTINGS_KEY = 'jamb_app_profile'

export const DEFAULT_SETTINGS = {
  name: 'Candidate',
  targetScore: 320,
  targetCourse: 'Computer Science',
  targetInstitution: 'University of Lagos (UNILAG)',
  dailyStudyHours: 3,
  examDate: '2027-03-15',
  startDate: new Date().toISOString().slice(0, 10),
  selectedSubjectIds: ['english', 'maths', 'physics', 'chemistry'],
  restDays: [0], // Sunday
  theme: 'dark',
  revisionIntervals: DEFAULT_REVISION_INTERVALS,
  maxRevisionReminders: MAX_REVISION_REMINDERS,
  sessionOverrides: {},
  lastActivity: null,
  onboarded: false,
  updatedAt: 0,
}

export function makeTopicState(topicId) {
  return emptyTopicState(topicId)
}

export async function loadSettings() {
  const saved = await idbGet('settings', SETTINGS_KEY)
  if (!saved) return { ...DEFAULT_SETTINGS }
  return { ...DEFAULT_SETTINGS, ...saved }
}

export async function saveSettings(settings) {
  await idbPut('settings', { id: SETTINGS_KEY, ...settings })
}

export async function loadTopicStates() {
  const rows = await idbGetAll('topicStates')
  const map = {}
  for (const row of rows) map[row.topicId] = normalizeTopicState(row.topicId, row)
  return map
}

export async function saveTopicState(state) {
  await idbPut('topicStates', normalizeTopicState(state.topicId, state))
}

export async function deleteTopicState(topicId) {
  await idbDelete('topicStates', topicId)
}

export async function loadStudySessions() {
  return await idbGetAll('sessions')
}

export async function saveStudySession(session) {
  await idbPut('sessions', { ...session, updatedAt: Date.now() })
}

export async function loadMockResults() {
  return await idbGetAll('mocks')
}

export async function saveMockResult(mockResult) {
  await idbPut('mocks', { ...mockResult, recordedAt: Date.now() })
}

export async function loadAttempts() {
  const rows = await idbGetAll('attempts')
  return rows.sort((a, b) => (b.answeredAt || 0) - (a.answeredAt || 0))
}

export async function saveAttempt(attempt) {
  await idbPut('attempts', {
    ...attempt,
    id: attempt.id || `attempt-${attempt.answeredAt || Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    answeredAt: attempt.answeredAt || Date.now(),
  })
}

export async function resetEverything() {
  await idbClearAll()
}

/**
 * Writes a merged cloud snapshot into IndexedDB without touching record
 * timestamps, so a later merge cannot mistake restored data for new edits.
 */
export async function applySnapshot(snapshot) {
  if (!snapshot) return
  const writes = []
  if (snapshot.settings) {
    writes.push(idbPut('settings', { id: SETTINGS_KEY, ...snapshot.settings }))
  }
  for (const state of Object.values(snapshot.states || {})) {
    if (state?.topicId) writes.push(idbPut('topicStates', state))
  }
  for (const session of snapshot.sessions || []) {
    if (session?.id) writes.push(idbPut('sessions', session))
  }
  for (const mock of snapshot.mocks || []) {
    if (mock?.id) writes.push(idbPut('mocks', mock))
  }
  for (const attempt of snapshot.attempts || []) {
    if (attempt?.id) writes.push(idbPut('attempts', attempt))
  }
  await Promise.all(writes)
}
