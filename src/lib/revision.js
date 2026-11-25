// Spaced revision scheduling.
//
// Intervals start at 1, 3, 7, 14 and 30 days. Strong performance stretches the
// next interval; a poor revision brings the topic back the next day.

export const DEFAULT_REVISION_INTERVALS = [1, 3, 7, 14, 30]
export const MAX_REVISION_REMINDERS = 5
const DAY_MS = 24 * 60 * 60 * 1000

export function revisionIntervals(settings) {
  const configured = settings?.revisionIntervals
  if (
    Array.isArray(configured) &&
    configured.length > 0 &&
    configured.every((value) => Number.isFinite(value) && value > 0)
  ) {
    return configured.map(Number).sort((a, b) => a - b)
  }
  return DEFAULT_REVISION_INTERVALS
}

/**
 * @param {object} options
 * @param {number|null} options.accuracy 0..1, or null when there is no attempt
 * @param {number} options.revisionCount how many revisions have been completed
 * @param {number} options.baseTime epoch ms
 * @param {number[]} options.intervals
 */
export function nextReviewAt({
  accuracy = null,
  revisionCount = 0,
  baseTime = Date.now(),
  intervals = DEFAULT_REVISION_INTERVALS,
}) {
  const safeIntervals =
    Array.isArray(intervals) && intervals.length ? intervals : DEFAULT_REVISION_INTERVALS
  let index = Math.min(Math.max(0, revisionCount), safeIntervals.length - 1)

  if (accuracy !== null) {
    if (accuracy < 0.5) index = 0
    else if (accuracy >= 0.9) index = Math.min(index + 1, safeIntervals.length - 1)
  }

  return baseTime + safeIntervals[index] * DAY_MS
}

export function reviewIntervalDays(state) {
  if (!state?.nextReviewAt) return null
  const anchor = state.lastStudiedAt || state.lastReviewedAt || Date.now()
  return Math.max(0, Math.round((state.nextReviewAt - anchor) / DAY_MS))
}

export function daysUntilReview(state, now = Date.now()) {
  if (!state?.nextReviewAt) return null
  return Math.ceil((state.nextReviewAt - now) / DAY_MS)
}

export function revisionStatus(state, now = Date.now()) {
  if (!state?.nextReviewAt) return { key: 'unscheduled', label: 'Not scheduled' }
  const days = daysUntilReview(state, now)
  if (days <= 0) return { key: 'due', label: 'Due now', days }
  if (days === 1) return { key: 'soon', label: 'Due tomorrow', days }
  return { key: 'scheduled', label: `In ${days} days`, days }
}

export function limitRevisionReminders(dueTopics, max = MAX_REVISION_REMINDERS) {
  return (dueTopics || []).slice(0, Math.max(0, max))
}
