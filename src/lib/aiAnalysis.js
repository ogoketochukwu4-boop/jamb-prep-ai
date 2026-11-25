// Rule-based knowledge diagnosis.
//
// This is the offline fallback used when no server AI call has been made. It
// reads the same canonical progress model as every other screen, so a topic
// marked "studied" is never described as mastered without evidence.

import { GET_SUBJECT_TOPICS, FULL_TOPIC_MAP } from '../data/fullSyllabus.js'
import {
  normalizeTopicState,
  readinessFromCounts,
  topicCounts,
  TOPIC_STATE,
} from './progress.js'

function confidenceFor(assessed, total) {
  if (!total || assessed === 0) return { key: 'insufficient', label: 'Insufficient evidence' }
  const ratio = assessed / total
  if (ratio < 0.1) return { key: 'low', label: 'Low confidence' }
  if (ratio < 0.35) return { key: 'medium', label: 'Medium confidence' }
  return { key: 'high', label: 'High confidence' }
}

export function analyzeStudentKnowledge(activeSubjects, states) {
  const activeTopics = activeSubjects.flatMap((subject) => GET_SUBJECT_TOPICS(subject.id))

  const whatIKnow = []
  const whatINeedToWorkOn = []
  const whatIDontKnowYet = []
  const untriaged = []

  const subjectMetrics = {}
  for (const subject of activeSubjects) {
    subjectMetrics[subject.id] = {
      subject,
      total: 0,
      mastered: 0,
      learning: 0,
      needsWork: 0,
      yetToLearn: 0,
      assessed: 0,
      readinessPercent: 0,
    }
  }

  for (const topic of activeTopics) {
    const state = normalizeTopicState(topic.id, states[topic.id])
    const metrics = subjectMetrics[topic.subjectId]
    if (metrics) {
      metrics.total += 1
      if (state.status === TOPIC_STATE.MASTERED) metrics.mastered += 1
      else if (state.status === TOPIC_STATE.LEARNING) metrics.learning += 1
      else if (state.status === TOPIC_STATE.NEEDS_REVIEW) metrics.needsWork += 1
      else metrics.yetToLearn += 1
      if (state.totalQuestions > 0) metrics.assessed += 1
    }

    if (state.selfStatus === 'learnt') whatIKnow.push(topic)
    else if (state.status === TOPIC_STATE.NEEDS_REVIEW) whatINeedToWorkOn.push(topic)
    else if (state.selfStatus === 'yet_to_learn' || state.status === TOPIC_STATE.NOT_STARTED) {
      whatIDontKnowYet.push(topic)
    } else {
      untriaged.push(topic)
    }
  }

  for (const subject of activeSubjects) {
    const metrics = subjectMetrics[subject.id]
    const counts = topicCounts(GET_SUBJECT_TOPICS(subject.id), states)
    metrics.readinessPercent = readinessFromCounts(counts).verifiedPercent
    metrics.counts = counts
  }

  const weakSubjects = Object.values(subjectMetrics).sort(
    (a, b) => a.readinessPercent - b.readinessPercent,
  )

  // Prerequisite blockers: a prerequisite that is not verified mastery blocks
  // every topic that depends on it.
  const foundationalBlockers = []
  for (const topic of activeTopics) {
    for (const prerequisiteId of topic.prerequisites || []) {
      const prerequisite = FULL_TOPIC_MAP[prerequisiteId]
      if (!prerequisite) continue
      const prerequisiteState = normalizeTopicState(prerequisiteId, states[prerequisiteId])
      if (prerequisiteState.status !== TOPIC_STATE.MASTERED) {
        foundationalBlockers.push({
          blockerTopic: prerequisite,
          blockedTopic: topic,
          status: prerequisiteState.status,
          reason: `${prerequisite.title} is a prerequisite for ${topic.title}. Your current evidence does not show mastery yet.`,
        })
      }
    }
  }

  const uniqueBlockerIds = new Set()
  const criticalFoundations = []
  for (const blocker of foundationalBlockers) {
    if (!uniqueBlockerIds.has(blocker.blockerTopic.id)) {
      uniqueBlockerIds.add(blocker.blockerTopic.id)
      criticalFoundations.push(blocker)
    }
  }

  const gaps = [...whatINeedToWorkOn, ...whatIDontKnowYet]
  const clusters = []

  const clusterSpecs = [
    {
      subjectId: 'english',
      threshold: 3,
      id: 'cluster-eng',
      name: 'English lexis, concord & oral forms',
      advice:
        'Use of English carries 60 questions. Concord, idioms, and vowel sounds improve through short repeated drills, not one long cram.',
    },
    {
      subjectId: 'maths',
      threshold: 3,
      id: 'cluster-mth',
      name: 'Mathematical foundations',
      advice:
        'Algebra, calculus, and geometry reward step-by-step practice. Work each example without looking, then check.',
    },
    {
      subjectId: 'physics',
      threshold: 3,
      id: 'cluster-phy',
      name: 'Physics mechanics, waves & electricity',
      advice:
        'Unit conversion and formula selection cause most lost marks. Practise one calculation family at a time.',
    },
    {
      subjectId: 'chemistry',
      threshold: 3,
      id: 'cluster-chm',
      name: 'Chemistry stoichiometry, bonding & organic',
      advice:
        'The mole concept and organic nomenclature are high-frequency. Build accuracy before speed.',
    },
  ]

  for (const spec of clusterSpecs) {
    const subjectGaps = gaps.filter((topic) => topic.subjectId === spec.subjectId)
    if (subjectGaps.length >= spec.threshold) {
      clusters.push({
        id: spec.id,
        name: spec.name,
        subjectId: spec.subjectId,
        severity: subjectGaps.length > 10 ? 'critical' : 'moderate',
        topics: subjectGaps,
        advice: spec.advice,
      })
    }
  }

  const studyPriorityQueue = [
    ...criticalFoundations.map((foundation) => ({
      ...foundation.blockerTopic,
      priorityLevel: 'Prerequisite',
      badgeColor: 'rose',
      actionText: 'Study the prerequisite first',
    })),
    ...whatINeedToWorkOn.slice(0, 8).map((topic) => ({
      ...topic,
      priorityLevel: 'Revision',
      badgeColor: 'amber',
      actionText: 'Revise, then prove it with questions',
    })),
    ...whatIDontKnowYet.slice(0, 10).map((topic) => ({
      ...topic,
      priorityLevel: 'New topic',
      badgeColor: 'emerald',
      actionText: 'Read the lesson or generate one',
    })),
  ]

  const assessedCount = activeTopics.filter(
    (topic) => normalizeTopicState(topic.id, states[topic.id]).totalQuestions > 0,
  ).length
  const confidence = confidenceFor(assessedCount, activeTopics.length)

  return {
    totalTopics: activeTopics.length,
    assessedCount,
    confidence,
    whatIKnow,
    whatINeedToWorkOn,
    whatIDontKnowYet,
    untriaged,
    subjectMetrics,
    weakSubjects,
    criticalFoundations,
    clusters,
    studyPriorityQueue: studyPriorityQueue.slice(0, 15),
  }
}
