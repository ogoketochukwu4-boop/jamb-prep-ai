// Deterministic "what should I study next?" engine.
//
// The order is deliberate: overdue revision first, then prerequisite blockers,
// then topics the student already struggled with, then new material. Nothing is
// random and nothing is based on fabricated performance data.

import {
  TOPIC_STATE,
  normalizeTopicState,
  topicCounts,
  readinessFromCounts,
} from './progress.js'
import { isDueForRevision } from './progress.js'

function subjectReadiness(activeSubjects, states) {
  const map = new Map()
  for (const subject of activeSubjects) {
    const topics = subject.topics || []
    const counts = topicCounts(topics, states)
    map.set(subject.id, readinessFromCounts(counts))
  }
  return map
}

function prerequisiteBlockers(activeTopics, states) {
  const blockers = new Set()
  const stateById = new Map(
    activeTopics.map((topic) => [topic.id, normalizeTopicState(topic.id, states[topic.id])]),
  )

  for (const topic of activeTopics) {
    const target = stateById.get(topic.id)
    if (!target || target.status === TOPIC_STATE.MASTERED) continue
    for (const prerequisiteId of topic.prerequisites || []) {
      const prerequisite = stateById.get(prerequisiteId)
      if (prerequisite && prerequisite.status !== TOPIC_STATE.MASTERED) {
        blockers.add(prerequisiteId)
      }
    }
  }
  return blockers
}

function scoreTopic({ topic, state, due, blocker, weakSubject, now }) {
  let score = 0
  const reasons = []

  if (due) {
    const overdueDays = Math.max(
      0,
      Math.floor((now - state.nextReviewAt) / (24 * 60 * 60 * 1000)),
    )
    score += 1000 + overdueDays * 25
    reasons.push(
      overdueDays > 0
        ? `Revision is ${overdueDays} day${overdueDays === 1 ? '' : 's'} overdue.`
        : 'Revision is due today.',
    )
  }

  if (blocker) {
    score += 500
    reasons.push('This is a prerequisite for topics you have not mastered.')
  }

  if (state.status === TOPIC_STATE.NEEDS_REVIEW) {
    score += 300
    reasons.push('Your recent practice shows this topic needs another pass.')
  } else if (state.status === TOPIC_STATE.LEARNING) {
    score += 120
    reasons.push('You have started this topic but have not verified mastery yet.')
  } else if (state.status === TOPIC_STATE.NOT_STARTED) {
    score += 60
    reasons.push('This topic has not been started.')
  }

  if (state.status === TOPIC_STATE.MASTERED) score -= 250

  if (weakSubject) score += 80 - weakSubject.verifiedPercent / 2

  return { score, reasons }
}

export function buildDailyFocus({
  activeSubjects = [],
  activeTopics = [],
  states = {},
  settings = {},
  now = Date.now(),
} = {}) {
  const readinessBySubject = subjectReadiness(activeSubjects, states)
  const blockers = prerequisiteBlockers(activeTopics, states)

  const ranked = activeTopics
    .map((topic) => {
      const state = normalizeTopicState(topic.id, states[topic.id])
      const due = isDueForRevision(state, now)
      const { score, reasons } = scoreTopic({
        topic,
        state,
        due,
        blocker: blockers.has(topic.id),
        weakSubject: readinessBySubject.get(topic.subjectId),
        now,
      })
      return { topic, state, score, reasons, due }
    })
    .filter((row) => row.state.status !== TOPIC_STATE.MASTERED || row.due)
    .sort((a, b) => b.score - a.score)

  const top = ranked[0] || null
  if (!top) {
    return {
      topic: null,
      state: null,
      reason: 'Everything is mastered. Keep the knowledge fresh with a timed mock.',
      activities: [],
      minutes: Math.round((Number(settings.dailyStudyHours) || 3) * 60),
      alternatives: [],
    }
  }

  const minutes = Math.round((Number(settings.dailyStudyHours) || 3) * 60)
  const conceptMinutes = Math.max(10, Math.round(minutes * 0.4))
  const exampleMinutes = Math.max(5, Math.round(minutes * 0.2))
  const practiceMinutes = Math.max(10, minutes - conceptMinutes - exampleMinutes)

  return {
    topic: top.topic,
    state: top.state,
    reason: top.reasons[0] || 'This is the highest-priority topic in your current plan.',
    activities: [
      {
        key: 'concept',
        label: 'Understand the concept',
        minutes: conceptMinutes,
        detail: 'Read the explanation and key definitions without skipping the prerequisites.',
      },
      {
        key: 'examples',
        label: 'Study worked examples',
        minutes: exampleMinutes,
        detail: 'Follow each step and redo one example without looking at the solution.',
      },
      {
        key: 'practice',
        label: 'Answer practice questions',
        minutes: practiceMinutes,
        detail: 'Use active recall, then review every mistake before moving on.',
      },
    ],
    minutes,
    alternatives: ranked.slice(1, 4).map((row) => ({
      topic: row.topic,
      state: row.state,
      reason: row.reasons[0],
    })),
  }
}

export function nextLessonTopic({ activeTopics, states, now = Date.now() }) {
  return buildDailyFocus({ activeTopics, states, now }).topic
}
