// AI Diagnostic & Knowledge Gap Analysis Engine
import { GET_SUBJECT_TOPICS, FULL_TOPIC_MAP } from '../data/fullSyllabus.js'
import { SUBJECT_MAP } from '../data/jambCatalogue.js'

export function analyzeStudentKnowledge(activeSubjects, states) {
  const activeTopics = activeSubjects.flatMap((s) => GET_SUBJECT_TOPICS(s.id))
  
  const whatIKnow = []
  const whatINeedToWorkOn = []
  const whatIDontKnowYet = []
  const untriaged = []

  // Subject breakdown metrics
  const subjectMetrics = {}
  activeSubjects.forEach((s) => {
    subjectMetrics[s.id] = {
      subject: s,
      total: 0,
      learnt: 0,
      needsWork: 0,
      yetToLearn: 0,
      readinessPercent: 0,
    }
  })

  activeTopics.forEach((topic) => {
    const sId = topic.subjectId
    const status = states[topic.id]?.status || 'untriaged'
    
    if (subjectMetrics[sId]) {
      subjectMetrics[sId].total += 1
      if (status === 'learnt') subjectMetrics[sId].learnt += 1
      else if (status === 'needs_work') subjectMetrics[sId].needsWork += 1
      else if (status === 'yet_to_learn') subjectMetrics[sId].yetToLearn += 1
    }

    if (status === 'learnt') whatIKnow.push(topic)
    else if (status === 'needs_work') whatINeedToWorkOn.push(topic)
    else if (status === 'yet_to_learn') whatIDontKnowYet.push(topic)
    else untriaged.push(topic)
  })

  // Calculate readiness percentage per subject
  Object.values(subjectMetrics).forEach((sm) => {
    if (sm.total > 0) {
      sm.readinessPercent = Math.round(
        ((sm.learnt * 1.0 + sm.needsWork * 0.5) / sm.total) * 100
      )
    }
  })

  // Weakest subjects ranked by lowest readiness percentage
  const weakSubjects = Object.values(subjectMetrics)
    .sort((a, b) => a.readinessPercent - b.readinessPercent)

  // Prerequisite blockers analysis:
  // Identify topics that are marked "yet_to_learn" or "needs_work" which act as prerequisites for other topics
  const foundationalBlockers = []
  activeTopics.forEach((topic) => {
    if (topic.prerequisites && topic.prerequisites.length > 0) {
      topic.prerequisites.forEach((preId) => {
        const preTopic = FULL_TOPIC_MAP[preId]
        if (preTopic) {
          const preStatus = states[preId]?.status || 'untriaged'
          if (preStatus !== 'learnt') {
            foundationalBlockers.push({
              blockerTopic: preTopic,
              blockedTopic: topic,
              status: preStatus,
              reason: `${preTopic.title} is a foundational prerequisite for ${topic.title}. You must master this first before attempting higher level concepts.`,
            })
          }
        }
      })
    }
  })

  // Deduplicate blockers
  const uniqueBlockerIds = new Set()
  const criticalFoundations = []
  foundationalBlockers.forEach((fb) => {
    if (!uniqueBlockerIds.has(fb.blockerTopic.id)) {
      uniqueBlockerIds.add(fb.blockerTopic.id)
      criticalFoundations.push(fb)
    }
  })

  // Knowledge Gap Clusters
  const clusters = []
  
  // English Lexis & Grammar cluster
  const englishGaps = [...whatINeedToWorkOn, ...whatIDontKnowYet].filter((t) => t.subjectId === 'english')
  if (englishGaps.length >= 3) {
    clusters.push({
      id: 'cluster-eng',
      name: 'English Lexis, Concord & Oral Mechanics',
      subjectId: 'english',
      severity: englishGaps.length > 7 ? 'Critical' : 'Moderate',
      topics: englishGaps,
      advice: 'The Use of English section contains 60 UTME questions. Grammar concord, idioms, and vowel sounds require focused repetition rather than single cramming.',
    })
  }

  // Maths Algebra & Calculus cluster
  const mathsGaps = [...whatINeedToWorkOn, ...whatIDontKnowYet].filter((t) => t.subjectId === 'maths')
  if (mathsGaps.length >= 3) {
    clusters.push({
      id: 'cluster-mth',
      name: 'Mathematical Foundations (Algebra, Calculus & Geometry)',
      subjectId: 'maths',
      severity: mathsGaps.length > 10 ? 'Critical' : 'Moderate',
      topics: mathsGaps,
      advice: 'Polynomials, differentiation, and circle theorems carry high question weight in UTME. Solve at least 25 step-by-step calculations per topic.',
    })
  }

  // Physics Mechanics & Electricity
  const phyGaps = [...whatINeedToWorkOn, ...whatIDontKnowYet].filter((t) => t.subjectId === 'physics')
  if (phyGaps.length >= 3) {
    clusters.push({
      id: 'cluster-phy',
      name: 'Physics Mechanics, Waves & Current Electricity',
      subjectId: 'physics',
      severity: phyGaps.length > 15 ? 'Critical' : 'Moderate',
      topics: phyGaps,
      advice: 'Newtonian motion, work/energy, and simple A.C. circuits form the core calculation blocks. Master unit conversions and formula derivations.',
    })
  }

  // Chemistry Stoichiometry & Organic
  const chmGaps = [...whatINeedToWorkOn, ...whatIDontKnowYet].filter((t) => t.subjectId === 'chemistry')
  if (chmGaps.length >= 3) {
    clusters.push({
      id: 'cluster-chm',
      name: 'Chemistry Stoichiometry, Bonding & Hydrocarbons',
      subjectId: 'chemistry',
      severity: chmGaps.length > 8 ? 'Critical' : 'Moderate',
      topics: chmGaps,
      advice: 'Mole concept, chemical equilibrium (Le Chatelier), and organic IUPAC nomenclature appear on almost every JAMB paper.',
    })
  }

  // Recommended Priority Queue (What to study first):
  // 1. Foundational blockers
  // 2. Weakest subject topics needing work (quick wins)
  // 3. Topics yet to learn from weakest subjects
  const studyPriorityQueue = [
    ...criticalFoundations.map((f) => ({
      ...f.blockerTopic,
      priorityLevel: 'Urgent Foundational',
      badgeColor: 'rose',
      actionText: 'Study Foundation First',
    })),
    ...whatINeedToWorkOn.slice(0, 8).map((t) => ({
      ...t,
      priorityLevel: 'High-Yield Revision',
      badgeColor: 'amber',
      actionText: 'Revise & Validate with Questions',
    })),
    ...whatIDontKnowYet.slice(0, 10).map((t) => ({
      ...t,
      priorityLevel: 'Core Curriculum',
      badgeColor: 'emerald',
      actionText: 'Read Structured Lesson',
    })),
  ]

  return {
    totalTopics: activeTopics.length,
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
