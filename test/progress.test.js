import test from 'node:test'
import assert from 'node:assert/strict'
import {
  TOPIC_STATE,
  TOPIC_STATE_META,
  normalizeTopicState,
  emptyTopicState,
  accuracyOf,
  isVerifiedMastery,
  selfStatusOf,
  topicCounts,
  readinessFromCounts,
  dueRevisionTopics,
  stateLabel,
} from '../src/lib/progress.js'

test('normalizeTopicState: legacy MASTERED without evidence becomes learning', () => {
  const state = normalizeTopicState('E1', { status: 'mastered', lastStudiedAt: null })
  assert.equal(state.status, TOPIC_STATE.LEARNING)
  assert.equal(state.selfStatus, 'learnt')
})

test('normalizeTopicState: learning below 60% accuracy becomes needs_review', () => {
  const state = normalizeTopicState('E1', { selfStatus: 'learnt', attempts: 3, totalQuestions: 5, totalCorrect: 2 })
  assert.equal(state.status, TOPIC_STATE.NEEDS_REVIEW)
})

test('normalizeTopicState: 5+ attempts at 80%+ is verified mastery', () => {
  const state = normalizeTopicState('E1', { attempts: 5, totalQuestions: 10, totalCorrect: 8 })
  assert.equal(state.status, TOPIC_STATE.MASTERED)
  assert.equal(state.verifiedMastered, true)
})

test('normalizeTopicState: 3 attempts at 80% is not verified mastery', () => {
  const state = normalizeTopicState('E1', { attempts: 3, totalQuestions: 5, totalCorrect: 4 })
  assert.equal(state.verifiedMastered, false)
})

test('normalizeTopicState: verifiedMastered flag is respected even below attempts threshold', () => {
  const state = normalizeTopicState('E1', { verifiedMastered: true })
  assert.equal(state.status, TOPIC_STATE.MASTERED)
})

test('selfStatusOf: normalises legacy statuses', () => {
  assert.equal(selfStatusOf('mastered'), 'learnt')
  assert.equal(selfStatusOf('needs_review'), 'needs_work')
  assert.equal(selfStatusOf('not_started'), 'untriaged')
  assert.equal(selfStatusOf('untriaged'), 'untriaged')
})

test('accuracyOf returns null when no attempts, else ratio', () => {
  assert.equal(accuracyOf({ totalQuestions: 0, totalCorrect: 0 }), null)
  assert.equal(accuracyOf({ totalQuestions: 4, totalCorrect: 1 }), 0.25)
})

test('topicCounts: sums canonical statuses', () => {
  const topics = [
    { id: 'a', subjectId: 's' },
    { id: 'b', subjectId: 's' },
  ]
  const counts = topicCounts(topics, {
    a: { selfStatus: 'learnt', attempts: 2, totalQuestions: 2, totalCorrect: 2 },
    b: {},
  })
  assert.equal(counts.total, 2)
  assert.equal(counts.learning, 1)
  assert.equal(counts.notStarted, 1)
})

test('readinessFromCounts: weights verified mastery at 100, review 50, learning 25', () => {
  const counts = topicCounts([{ id: 'a' }], {
    a: { selfStatus: 'learnt', attempts: 5, totalQuestions: 10, totalCorrect: 9 },
  })
  assert.equal(counts.mastered, 1)
  assert.equal(readinessFromCounts(counts).verifiedPercent, 100)

  const mixed = topicCounts([{ id: 'a' }, { id: 'b' }], {
    a: { selfStatus: 'learnt', attempts: 5, totalQuestions: 10, totalCorrect: 9 },
    b: { selfStatus: 'untriaged' },
  })
  const readiness = readinessFromCounts(mixed)
  assert.equal(mixed.mastered, 1)
  assert.equal(readiness.verifiedPercent, 50)
  assert.equal(readiness.masteryPercent, 50)
})

test('dueRevisionTopics: returns topics with nextReviewAt in the past', () => {
  const now = Date.now()
  const topics = [{ id: 'a', subjectId: 's' }, { id: 'b', subjectId: 's' }, { id: 'c', subjectId: 's' }]
  const states = {
    a: { selfStatus: 'mastered', verifiedMastered: true, nextReviewAt: now - 1000, lastReviewedAt: now - 86400000, revisionCount: 1 },
    b: { selfStatus: 'mastered', verifiedMastered: true, nextReviewAt: now + 86400000 * 29, lastReviewedAt: now, revisionCount: 1 },
    c: {},
  }
  const due = dueRevisionTopics(topics, states, now)
  assert.deepEqual(due.map((row) => row.topic.id), ['a'])
})

test('TOPIC_STATE_META: has dotClass and textClass for every canonical status', () => {
  for (const status of Object.values(TOPIC_STATE)) {
    assert.ok(TOPIC_STATE_META[status].dotClass, `dotClass for ${status}`)
    assert.ok(TOPIC_STATE_META[status].textClass, `textClass for ${status}`)
    assert.ok(TOPIC_STATE_META[status].label, `label for ${status}`)
  }
})

test('emptyTopicState normalises to not_started', () => {
  const state = emptyTopicState('Z')
  assert.equal(state.status, TOPIC_STATE.NOT_STARTED)
  assert.equal(state.selfStatus, 'untriaged')
})

test('isVerifiedMastery: requires both attempts and accuracy threshold', () => {
  assert.equal(isVerifiedMastery({ attempts: 5, totalQuestions: 10, totalCorrect: 8 }), true)
  assert.equal(isVerifiedMastery({ attempts: 5, totalQuestions: 10, totalCorrect: 7 }), false)
  assert.equal(isVerifiedMastery(null), false)
})

test('stateLabel returns a non-empty label for every status', () => {
  for (const status of Object.values(TOPIC_STATE)) {
    assert.ok(stateLabel({ status }))
  }
})
