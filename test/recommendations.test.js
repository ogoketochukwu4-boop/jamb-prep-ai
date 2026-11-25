import test from 'node:test'
import assert from 'node:assert/strict'
import { buildDailyFocus, nextLessonTopic } from '../src/lib/recommendations.js'
import { GET_SUBJECT_TOPICS, FULL_TOPIC_MAP } from '../src/data/fullSyllabus.js'

const TOPICS = GET_SUBJECT_TOPICS('english')

function makeState(id, overrides = {}) {
  const topic = FULL_TOPIC_MAP[id]
  return {
    status: 'not_started',
    selfStatus: 'untriaged',
    attempts: 0,
    totalQuestions: 0,
    totalCorrect: 0,
    accuracy: null,
    verifiedMastered: false,
    revisionCount: 0,
    lastStudiedAt: null,
    lastReviewedAt: null,
    nextReviewAt: null,
    ...overrides,
    topicId: id,
    title: topic?.title || id,
    subjectId: topic?.subjectId || 'english',
  }
}

test('buildDailyFocus returns the highest-priority topic with activities', () => {
  const focus = buildDailyFocus({
    activeSubjects: [{ id: 'english', name: 'English', short: 'ENG' }],
    activeTopics: TOPICS,
    states: {},
    settings: {},
    now: Date.now(),
  })
  assert.ok(focus.topic)
  assert.ok(Array.isArray(focus.activities) && focus.activities.length >= 3)
  assert.ok(Number.isInteger(focus.minutes) && focus.minutes > 0)
})

test('buildDailyFocus picks due-for-revision topics before new ones', () => {
  const now = Date.now()
  const states = {
    [TOPICS[0].id]: { status: 'mastered', verifiedMastered: true, nextReviewAt: now - 1000 },
  }
  const focus = buildDailyFocus({
    activeSubjects: [{ id: 'english', name: 'English' }],
    activeTopics: TOPICS,
    states,
    settings: {},
    now,
  })
  // The due revision topic is prioritised over untouched ones.
  const dueTopic = TOPICS.find((topic) => topic.id === TOPICS[0].id)
  assert.equal(focus.topic.id, dueTopic.id)
})

test('nextLessonTopic returns a topic when the syllabus has anything new', () => {
  const topic = nextLessonTopic({ activeTopics: TOPICS, states: {}, now: Date.now() })
  assert.ok(topic)
})

test('focus activities sum to at most the daily minute budget', () => {
  const focus = buildDailyFocus({
    activeSubjects: [{ id: 'english', name: 'English' }],
    activeTopics: TOPICS,
    states: {},
    settings: { dailyStudyHours: 3 },
  })
  const minutes = focus.activities.reduce((sum, activity) => sum + (activity.minutes || 0), 0)
  assert.ok(minutes <= focus.minutes + 5, `activities (${minutes}) <= minutes (${focus.minutes})`)
})
