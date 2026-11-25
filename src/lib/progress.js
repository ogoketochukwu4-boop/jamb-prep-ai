// Canonical topic-progress model.
//
// The app keeps two ideas separate:
//   * selfStatus     — what the student says about the topic
//   * verifiedMastery — what repeated practice evidence supports
//
// A self-reported "learnt" topic is LEARNING, not MASTERED. This prevents a
// button tap from inflating readiness and keeps every screen on one formula.

export const TOPIC_STATE = {
  NOT_STARTED: 'not_started',
  LEARNING: 'learning',
  NEEDS_REVIEW: 'needs_review',
  MASTERED: 'mastered',
}

export const TOPIC_STATE_META = {
  [TOPIC_STATE.NOT_STARTED]: {
    label: 'Not started',
    short: 'New',
    tone: 'slate',
    dotClass: 'bg-slate-600',
    textClass: 'text-slate-400',
    bgClass: 'bg-white/[0.05]',
    borderClass: 'border-white/[0.08]',
  },
  [TOPIC_STATE.LEARNING]: {
    label: 'Learning',
    short: 'Learning',
    tone: 'sky',
    dotClass: 'bg-sky-400/80',
    textClass: 'text-sky-200',
    bgClass: 'bg-sky-400/10',
    borderClass: 'border-sky-400/25',
  },
  [TOPIC_STATE.NEEDS_REVIEW]: {
    label: 'Needs review',
    short: 'Review',
    tone: 'amber',
    dotClass: 'bg-amber-400/80',
    textClass: 'text-amber-200',
    bgClass: 'bg-amber-400/10',
    borderClass: 'border-amber-400/25',
  },
  [TOPIC_STATE.MASTERED]: {
    label: 'Mastered',
    short: 'Mastered',
    tone: 'emerald',
    dotClass: 'bg-emerald-400/80',
    textClass: 'text-emerald-200',
    bgClass: 'bg-emerald-400/10',
    borderClass: 'border-emerald-400/25',
  },
}

export const VERIFIED_ATTEMPT_THRESHOLD = 5
export const VERIFIED_ACCURACY_THRESHOLD = 0.8

const SELF_STATUSES = new Set([
  'untriaged',
  'learnt',
  'needs_work',
  'yet_to_learn',
])

/** Convert any historical/current status into the self-reported vocabulary. */
export function selfStatusOf(stateOrStatus) {
  const raw =
    typeof stateOrStatus === 'string'
      ? stateOrStatus
      : stateOrStatus?.selfStatus || stateOrStatus?.status

  switch (raw) {
    case 'learnt':
      return 'learnt'
    case 'needs_work':
      return 'needs_work'
    case 'yet_to_learn':
      return 'yet_to_learn'
    case 'learning':
      return 'learnt'
    case 'needs_review':
      return 'needs_work'
    case 'mastered':
      return 'learnt'
    case 'not_started':
      return 'untriaged'
    default:
      return SELF_STATUSES.has(raw) ? raw : 'untriaged'
  }
}

export function accuracyOf(state) {
  const total = Number(state?.totalQuestions) || 0
  if (total <= 0) return null
  return Math.min(1, Math.max(0, (Number(state?.totalCorrect) || 0) / total))
}

export function isVerifiedMastery(state) {
  if (!state) return false
  if (state.verifiedMastered === true) return true
  const attempts = Number(state.attempts) || 0
  const accuracy = accuracyOf(state)
  return (
    attempts >= VERIFIED_ATTEMPT_THRESHOLD &&
    accuracy !== null &&
    accuracy >= VERIFIED_ACCURACY_THRESHOLD
  )
}

/** Returns a normalized copy with consistent, derived fields. */
export function normalizeTopicState(topicId, raw) {
  const state = raw || {}
  const selfStatus = selfStatusOf(state)
  const attempts = Math.max(0, Number(state.attempts) || 0)
  const totalQuestions = Math.max(0, Number(state.totalQuestions) || 0)
  const totalCorrect = Math.min(
    totalQuestions,
    Math.max(0, Number(state.totalCorrect) || 0),
  )
  const accuracy = totalQuestions > 0 ? totalCorrect / totalQuestions : null
  const verifiedMastered = isVerifiedMastery({ ...state, attempts, totalQuestions, totalCorrect })

  let status = TOPIC_STATE.NOT_STARTED
  if (verifiedMastered) {
    status = TOPIC_STATE.MASTERED
  } else if (selfStatus === 'needs_work') {
    status = TOPIC_STATE.NEEDS_REVIEW
  } else if (selfStatus === 'learnt') {
    status =
      accuracy !== null && accuracy < 0.6
        ? TOPIC_STATE.NEEDS_REVIEW
        : TOPIC_STATE.LEARNING
  } else if (attempts > 0) {
    status =
      accuracy !== null && accuracy < 0.6
        ? TOPIC_STATE.NEEDS_REVIEW
        : TOPIC_STATE.LEARNING
  }

  return {
    ...state,
    topicId: state.topicId || topicId,
    selfStatus,
    status,
    attempts,
    totalQuestions,
    totalCorrect,
    accuracy,
    verifiedMastered,
    masteryScore: accuracy === null ? 0 : Math.round(accuracy * 100),
    lastScore: Number(state.lastScore) || 0,
    revisionCount: Math.max(0, Number(state.revisionCount) || 0),
    lastStudiedAt: state.lastStudiedAt || null,
    lastReviewedAt: state.lastReviewedAt || null,
    nextReviewAt: state.nextReviewAt || null,
  }
}

export function emptyTopicState(topicId) {
  return normalizeTopicState(topicId, {
    topicId,
    selfStatus: 'untriaged',
    attempts: 0,
    totalQuestions: 0,
    totalCorrect: 0,
    lastStudiedAt: null,
    lastReviewedAt: null,
    nextReviewAt: null,
    revisionCount: 0,
    updatedAt: Date.now(),
  })
}

/**
 * Aggregate counts for a set of syllabus topics.
 * `classified` means the student gave any self-report; `assessed` means real
 * question evidence exists.
 */
export function topicCounts(topics = [], states = {}) {
  const counts = {
    total: topics.length,
    notStarted: 0,
    learning: 0,
    needsReview: 0,
    mastered: 0,
    selfReportedLearnt: 0,
    selfReportedNeedsWork: 0,
    classified: 0,
    assessed: 0,
    untriaged: 0,
    dueRevision: 0,
  }

  const now = Date.now()
  for (const topic of topics) {
    const state = normalizeTopicState(topic.id, states[topic.id])
    const statusKey = state.status === TOPIC_STATE.NOT_STARTED ? 'notStarted' : state.status
    counts[statusKey] += 1

    if (state.selfStatus === 'learnt') counts.selfReportedLearnt += 1
    if (state.selfStatus === 'needs_work') counts.selfReportedNeedsWork += 1
    if (state.selfStatus !== 'untriaged') counts.classified += 1
    else counts.untriaged += 1
    if (state.totalQuestions > 0) counts.assessed += 1
    if (state.nextReviewAt && state.nextReviewAt <= now) counts.dueRevision += 1
  }

  return counts
}

export function readinessFromCounts(counts) {
  const total = Math.max(1, counts.total || 0)

  // Legacy, self-reported measure. Kept in the UI so existing students do not
  // lose their progress, but always labelled as self-reported.
  const selfReported =
    ((counts.selfReportedLearnt + counts.selfReportedNeedsWork * 0.5) / total) * 100

  // Evidence-backed measure. Learning with no verified evidence is worth 25%,
  // needs-review 50%, verified mastery 100%.
  const verified =
    ((counts.mastered + counts.needsReview * 0.5 + counts.learning * 0.25) / total) *
    100

  return {
    selfReportedPercent: Math.round(selfReported),
    verifiedPercent: Math.round(verified),
    masteryPercent: Math.round((counts.mastered / total) * 100),
    assessedPercent: Math.round((counts.assessed / total) * 100),
    classifiedPercent: Math.round((counts.classified / total) * 100),
  }
}

export function subjectCounts(activeSubjects = [], states = {}) {
  return activeSubjects.map((subject) => {
    const topics = subject.topics || []
    const counts = topicCounts(topics, states)
    return { subject, topics, counts, ...readinessFromCounts(counts) }
  })
}

export function isDueForRevision(state, now = Date.now()) {
  const normalized = normalizeTopicState(state?.topicId, state)
  return Boolean(normalized.nextReviewAt && normalized.nextReviewAt <= now)
}

export function dueRevisionTopics(topics = [], states = {}, now = Date.now()) {
  return topics
    .map((topic) => ({
      topic,
      state: normalizeTopicState(topic.id, states[topic.id]),
    }))
    .filter(({ state }) => state.nextReviewAt && state.nextReviewAt <= now)
    .sort((a, b) => a.state.nextReviewAt - b.state.nextReviewAt)
}

export function stateLabel(state) {
  return TOPIC_STATE_META[normalizeTopicState(state?.topicId, state).status].label
}
