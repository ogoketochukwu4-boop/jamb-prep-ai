// Algorithmic 6-Week Visual Timetable Generator
import { GET_SUBJECT_TOPICS, FULL_TOPIC_MAP } from '../data/fullSyllabus.js'
import { SUBJECT_MAP } from '../data/jambCatalogue.js'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export function generateSixWeekPlan(activeSubjects, states, dailyHours = 3, startDateStr) {
  const activeTopics = activeSubjects.flatMap((s) => GET_SUBJECT_TOPICS(s.id))
  
  // Categorize topics based on assessment
  const foundationalTopics = []
  const yetToLearnTopics = []
  const needsWorkTopics = []
  const learntTopics = []

  activeTopics.forEach((t) => {
    const st = states[t.id]?.status || 'untriaged'
    if (t.prerequisites && t.prerequisites.length > 0 && st !== 'learnt') {
      foundationalTopics.push(t)
    } else if (st === 'yet_to_learn' || st === 'untriaged') {
      yetToLearnTopics.push(t)
    } else if (st === 'needs_work') {
      needsWorkTopics.push(t)
    } else {
      learntTopics.push(t)
    }
  })

  // Priority pool for scheduling: Foundations first, then YetToLearn, then NeedsWork, then periodic reviews of Learnt
  const priorityPool = [
    ...foundationalTopics,
    ...yetToLearnTopics,
    ...needsWorkTopics,
    ...learntTopics,
  ]

  // Track cursor per subject to ensure daily subject balance
  const subjectPools = {}
  activeSubjects.forEach((s) => {
    subjectPools[s.id] = priorityPool.filter((t) => t.subjectId === s.id)
  })

  const subjectCursors = {}
  activeSubjects.forEach((s) => {
    subjectCursors[s.id] = 0
  })

  const weeks = []
  const startDate = startDateStr ? new Date(startDateStr) : new Date()

  // 6 Weeks = 42 Days
  for (let w = 1; w <= 6; w++) {
    const days = []

    for (let d = 0; d < 7; d++) {
      const dayIndex = (w - 1) * 7 + d
      const dayDate = new Date(startDate)
      dayDate.setDate(startDate.getDate() + dayIndex)
      const dayName = DAYS[d]
      const isSunday = d === 6 // Sunday is mock / comprehensive review day

      const sessions = []

      if (isSunday) {
        // Sunday: Weekly CBT Simulation & Error Review
        sessions.push({
          id: `w${w}-d${d}-mock`,
          weekNumber: w,
          dayNumber: dayIndex + 1,
          dateStr: dayDate.toISOString().slice(0, 10),
          dayName,
          subjectId: 'english',
          topicId: 'E-REV',
          topicTitle: `Week ${w} Mock & Diagnostic Review`,
          sessionType: 'mock',
          durationMinutes: 90,
          targetQuestions: 60,
          learningObjectives: [
            'Simulate 1-hour timed exam conditions across all 4 subjects',
            'Identify incorrect answers and log root causes in personal error journal',
          ],
        })
      } else {
        // Mon-Sat: Schedule 2 balanced sessions per day from 2 distinct subjects
        // Subject rotation: alternating pairs (e.g. Subj 0 & 1, then Subj 2 & 3, etc.)
        const pairIndex = d % 2 === 0 ? [0, 1] : [2, 3]
        const firstSubj = activeSubjects[pairIndex[0]] || activeSubjects[0]
        const secondSubj = activeSubjects[pairIndex[1]] || activeSubjects[1] || activeSubjects[0]

        // Session 1
        const pool1 = subjectPools[firstSubj.id] || []
        const cursor1 = subjectCursors[firstSubj.id] % Math.max(1, pool1.length)
        const topic1 = pool1[cursor1] || activeTopics[0]
        subjectCursors[firstSubj.id] += 1

        sessions.push({
          id: `w${w}-d${d}-s1`,
          weekNumber: w,
          dayNumber: dayIndex + 1,
          dateStr: dayDate.toISOString().slice(0, 10),
          dayName,
          subjectId: firstSubj.id,
          topicId: topic1.id,
          topicTitle: topic1.title,
          sessionType: states[topic1.id]?.status === 'needs_work' ? 'revision' : 'new_topic',
          durationMinutes: Math.round((dailyHours * 60) / 2),
          targetQuestions: 25,
          learningObjectives: topic1.objectives || [
            `Understand foundational principles of ${topic1.title}`,
            'Solve 25 UTME multiple-choice questions with full explanations',
          ],
        })

        // Session 2
        const pool2 = subjectPools[secondSubj.id] || []
        const cursor2 = subjectCursors[secondSubj.id] % Math.max(1, pool2.length)
        const topic2 = pool2[cursor2] || activeTopics[1] || activeTopics[0]
        subjectCursors[secondSubj.id] += 1

        sessions.push({
          id: `w${w}-d${d}-s2`,
          weekNumber: w,
          dayNumber: dayIndex + 1,
          dateStr: dayDate.toISOString().slice(0, 10),
          dayName,
          subjectId: secondSubj.id,
          topicId: topic2.id,
          topicTitle: topic2.title,
          sessionType: states[topic2.id]?.status === 'needs_work' ? 'revision' : 'new_topic',
          durationMinutes: Math.round((dailyHours * 60) / 2),
          targetQuestions: 25,
          learningObjectives: topic2.objectives || [
            `Master key definitions and problem solving for ${topic2.title}`,
            'Review common exam traps and calculation pitfalls',
          ],
        })
      }

      days.push({
        dayNumber: dayIndex + 1,
        dayName,
        dateStr: dayDate.toISOString().slice(0, 10),
        isSunday,
        sessions,
      })
    }

    weeks.push({
      weekNumber: w,
      title: `Week ${w}: ${getWeekMilestoneTitle(w)}`,
      days,
    })
  }

  return weeks
}

function getWeekMilestoneTitle(w) {
  switch (w) {
    case 1:
      return 'Foundations, Number Systems & Mechanics Setup'
    case 2:
      return 'Algebraic Equations & Molecular Structure'
    case 3:
      return 'Geometry, Waves & Chemical Reactions'
    case 4:
      return 'Calculus, Electricity & Organic Synthesis'
    case 5:
      return 'Statistics, Modern Physics & Intensive Drills'
    case 6:
      return 'Full-Length CBT Mocks, Weakness Repair & Sprint'
    default:
      return `Study Block ${w}`
  }
}
