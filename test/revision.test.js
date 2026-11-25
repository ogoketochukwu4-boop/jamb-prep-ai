import test from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_REVISION_INTERVALS,
  MAX_REVISION_REMINDERS,
  nextReviewAt,
  reviewIntervalDays,
  daysUntilReview,
  revisionStatus,
  limitRevisionReminders,
} from '../src/lib/revision.js'

test('DEFAULT_REVISION_INTERVALS is [1, 3, 7, 14, 30]', () => {
  assert.deepEqual(DEFAULT_REVISION_INTERVALS, [1, 3, 7, 14, 30])
})

test('nextReviewAt uses interval 1 by default when no base/anchor given', () => {
  const now = Date.now()
  const next = nextReviewAt({ baseTime: now })
  assert.equal(next, now + DEFAULT_REVISION_INTERVALS[0] * 86400000)
})

test('nextReviewAt: low accuracy brings the review forward to day 1', () => {
  const now = Date.now()
  const next = nextReviewAt({ accuracy: 0.4, revisionCount: 4, baseTime: now })
  assert.equal(next, now + 86400000)
})

test('nextReviewAt: high accuracy moves to the next interval', () => {
  const now = Date.now()
  const state = { selfStatus: 'learnt', accuracy: 0.95, attempts: 10 }
  // Simulate the state shape used by progress.normalizeTopicState via a raw call
  const next = nextReviewAt({ accuracy: 0.95, revisionCount: 2, baseTime: now })
  const expected = now + [1, 3, 7, 14, 30][3] * 86400000
  assert.equal(next, expected)
  void state
})

test('reviewIntervalDays rounds to days from anchor', () => {
  const base = Date.now()
  const state = { nextReviewAt: base + 3.2 * 86400000, lastStudiedAt: base }
  assert.equal(reviewIntervalDays(state), 3)
})

test('daysUntilReview can be negative when overdue', () => {
  const state = { nextReviewAt: Date.now() - 86400000 * 2 }
  const days = daysUntilReview(state)
  assert.ok(days <= 0)
})

test('revisionStatus: unscheduled vs due vs scheduled', () => {
  assert.equal(revisionStatus({}).key, 'unscheduled')
  assert.equal(revisionStatus({ nextReviewAt: Date.now() - 5000 }).key, 'due')
  assert.equal(revisionStatus({ nextReviewAt: Date.now() + 2 * 86400000 }).key, 'scheduled')
})

test('limitRevisionReminders caps at MAX_REVISION_REMINDERS', () => {
  const items = Array.from({ length: 10 }, (_, index) => ({ id: index }))
  assert.equal(limitRevisionReminders(items).length, MAX_REVISION_REMINDERS)
  assert.equal(MAX_REVISION_REMINDERS, 5)
})
