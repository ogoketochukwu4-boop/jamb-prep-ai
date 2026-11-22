import { idbGet, idbGetAll, idbPut, idbDelete, idbClearAll } from './db.js'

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
  onboarded: false,
  updatedAt: 0,
}

export function makeTopicState(topicId) {
  return {
    topicId,
    status: 'untriaged', // untriaged | learnt | needs_work | yet_to_learn
    attempts: 0,
    masteryScore: 0,
    lastScore: 0,
    lastStudiedAt: null,
    nextReviewAt: null,
    totalQuestions: 0,
    totalCorrect: 0,
    updatedAt: Date.now(),
  }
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
  for (const row of rows) map[row.topicId] = row
  return map
}

export async function saveTopicState(state) {
  await idbPut('topicStates', { ...state, updatedAt: Date.now() })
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
  await Promise.all(writes)
}
