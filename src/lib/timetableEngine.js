// Deterministic six-week study timetable.
//
// The plan is built from the real calendar (local dates, real weekday names),
// respects rest days, and prioritises due revision before new material. It
// never invents a topic title or a fixed "week 3 is geometry" narrative.

import { GET_SUBJECT_TOPICS } from '../data/fullSyllabus.js'
import { normalizeTopicState, TOPIC_STATE } from './progress.js'

const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
]

const WEEK_TITLES = [
  'Stabilise the foundations',
  'Close the prerequisite gaps',
  'Build accuracy under pressure',
  'Mixed practice and repair',
  'Timed sections and weak spots',
  'Full mocks and final repair',
]

function parseLocalDate(value) {
  if (!value) {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), now.getDate())
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value))
  if (!match) return parseLocalDate(null)
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

function toDateString(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function addDays(date, count) {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  copy.setDate(copy.getDate() + count)
  return copy
}

function topicPriority(state, now) {
  if (state.nextReviewAt && state.nextReviewAt <= now) return 0
  if (state.status === TOPIC_STATE.NEEDS_REVIEW) return 1
  if (state.status === TOPIC_STATE.LEARNING) return 2
  if (state.status === TOPIC_STATE.NOT_STARTED) return 3
  return 4
}

function buildSubjectQueues(activeSubjects, states, now) {
  const queues = new Map()
  for (const subject of activeSubjects) {
    const topics = GET_SUBJECT_TOPICS(subject.id)
      .map((topic) => ({
        topic,
        state: normalizeTopicState(topic.id, states[topic.id]),
      }))
      .sort((a, b) => {
        const priority = topicPriority(a.state, now) - topicPriority(b.state, now)
        if (priority !== 0) return priority
        if (a.state.nextReviewAt && b.state.nextReviewAt) {
          return a.state.nextReviewAt - b.state.nextReviewAt
        }
        return a.topic.id.localeCompare(b.topic.id)
      })
    queues.set(subject.id, topics)
  }
  return queues
}

function makeSession({
  planKey,
  weekNumber,
  dayIndex,
  date,
  subject,
  topic,
  sessionType,
  durationMinutes,
  targetQuestions,
}) {
  return {
    id: `${planKey}-w${weekNumber}-d${dayIndex}-${sessionType}-${topic.id}`,
    weekNumber,
    dayNumber: dayIndex + 1,
    dateStr: toDateString(date),
    dayName: DAY_NAMES[date.getDay()],
    subjectId: subject.id,
    topicId: topic.id,
    topicTitle: topic.title,
    sessionType,
    durationMinutes,
    targetQuestions,
    learningObjectives: (topic.objectives || []).slice(0, 2),
    revision: sessionType === 'revision',
  }
}

export function generateSixWeekPlan(
  activeSubjects = [],
  states = {},
  dailyHours = 3,
  startDateStr,
  options = {},
) {
  const now = options.now || Date.now()
  const restDays = Array.isArray(options.restDays) ? options.restDays : [0]
  const startDate = parseLocalDate(startDateStr || options.startDate)
  const planKey = `plan-${toDateString(startDate)}`
  const dailyMinutes = Math.max(30, Math.round((Number(dailyHours) || 3) * 60))
  const subjects = activeSubjects.filter(Boolean)
  const queues = buildSubjectQueues(subjects, states, now)
  const cursors = new Map(subjects.map((subject) => [subject.id, 0]))
  const seen = new Set()
  const weeks = []

  const nextTopic = (subjectId, preferRevisionFirst) => {
    const queue = queues.get(subjectId) || []
    if (!queue.length) return null
    const cursor = cursors.get(subjectId) || 0
    const ordered = queue.map((_, index) => queue[(cursor + index) % queue.length])
    const unused = ordered.filter((entry) => !seen.has(`${subjectId}:${entry.topic.id}`))
    const pool = unused.length ? unused : ordered

    let choice = pool[0]
    if (preferRevisionFirst) {
      const revision = pool.find((entry) => topicPriority(entry.state, now) <= 1)
      if (revision) choice = revision
    }

    cursors.set(subjectId, cursor + ordered.indexOf(choice) + 1)
    seen.add(`${subjectId}:${choice.topic.id}`)
    return choice
  }

  for (let weekNumber = 1; weekNumber <= 6; weekNumber += 1) {
    const days = []
    const weekStart = addDays(startDate, (weekNumber - 1) * 7)

    for (let dayOffset = 0; dayOffset < 7; dayOffset += 1) {
      const date = addDays(weekStart, dayOffset)
      const dayIndex = (weekNumber - 1) * 7 + dayOffset
      const isRest = restDays.includes(date.getDay())
      const isLastStudyDay =
        dayOffset === 6 ||
        (dayOffset === 5 && restDays.includes(0))
      const sessions = []

      if (!isRest && isLastStudyDay) {
        sessions.push({
          id: `${planKey}-w${weekNumber}-d${dayIndex}-weekly-check`,
          weekNumber,
          dayNumber: dayIndex + 1,
          dateStr: toDateString(date),
          dayName: DAY_NAMES[date.getDay()],
          subjectId: 'mixed',
          topicId: 'weekly-check',
          topicTitle: `Week ${weekNumber} check: timed mixed questions`,
          sessionType: 'mock',
          durationMinutes: Math.min(120, Math.max(45, Math.round(dailyMinutes * 0.7))),
          targetQuestions: 40,
          learningObjectives: [
            'Work under a real time limit',
            'Log every wrong answer before leaving the session',
          ],
          revision: false,
        })
      }

      if (!isRest) {
        const sessionCount = dailyMinutes <= 60 ? 1 : 2
        const minutesEach = Math.max(20, Math.round(dailyMinutes / sessionCount))
        const startSubjectIndex = (weekNumber * 7 + dayOffset) % Math.max(1, subjects.length)

        for (let slot = 0; slot < sessionCount; slot += 1) {
          const subject = subjects[(startSubjectIndex + slot) % Math.max(1, subjects.length)]
          if (!subject) continue
          const entry = nextTopic(subject.id, slot === 0)
          if (!entry) continue
          const isRevision =
            topicPriority(entry.state, now) <= 1 || entry.state.status === TOPIC_STATE.MASTERED
          sessions.push(
            makeSession({
              planKey,
              weekNumber,
              dayIndex,
              date,
              subject,
              topic: entry.topic,
              sessionType: isRevision ? 'revision' : 'new_topic',
              durationMinutes: minutesEach,
              targetQuestions: Math.max(10, Math.round(minutesEach / 2)),
            }),
          )
        }
      }

      days.push({
        dayNumber: dayIndex + 1,
        dayName: DAY_NAMES[date.getDay()],
        dateStr: toDateString(date),
        isRest,
        sessions,
      })
    }

    weeks.push({
      weekNumber,
      title: `Week ${weekNumber} · ${WEEK_TITLES[weekNumber - 1]}`,
      days,
    })
  }

  return weeks
}

/** Finds sessions that should have happened already but were not completed. */
export function missedSessions(weeks = [], completedIds = new Set(), todayStr = toDateString(new Date())) {
  return weeks
    .flatMap((week) => week.days)
    .flatMap((day) => day.sessions.map((session) => ({ ...session, day })))
    .filter((session) => session.dateStr < todayStr && !completedIds.has(session.id))
}
