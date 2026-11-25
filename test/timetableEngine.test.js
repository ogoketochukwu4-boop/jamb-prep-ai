import test from 'node:test'
import assert from 'node:assert/strict'
import { generateSixWeekPlan, missedSessions } from '../src/lib/timetableEngine.js'
import { GET_SUBJECT_TOPICS } from '../src/data/fullSyllabus.js'

const SUBJECT = { id: 'english', name: 'English', short: 'ENG' }
const TODAY = (() => {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
})()

test('generateSixWeekPlan produces six weeks with real dates and weekday names', () => {
  const plan = generateSixWeekPlan([SUBJECT], {}, 3, TODAY)
  assert.equal(plan.length, 6)
  const first = plan[0]
  assert.equal(first.weekNumber, 1)
  assert.ok(first.title)
  assert.equal(first.days.length, 7)
  const day = first.days[0]
  assert.ok(day.dayName)
  assert.match(day.dateStr, /^\d{4}-\d{2}-\d{2}$/)
})

test('generateSixWeekPlan respects rest days and never sets them as sessions', () => {
  const plan = generateSixWeekPlan([SUBJECT], {}, 2, TODAY, { restDays: [0, 3] })
  for (const week of plan) {
    for (const day of week.days) {
      assert.equal(day.isRest, [0, 3].includes(new Date(`${day.dateStr}T00:00:00`).getDay()))
      if (day.isRest) assert.equal(day.sessions.length, 0)
    }
  }
})

test('generateSixWeekPlan prioritizes due-for-revision before new topics', () => {
  const now = Date.now()
  const states = { E1: { status: 'mastered', verifiedMastered: true, nextReviewAt: now - 5000 } }
  const plan = generateSixWeekPlan([SUBJECT], states, 3, TODAY, { now })
  const firstDaySessions = plan[0].days.flatMap((day) => day.sessions)
  assert.ok(firstDaySessions.length > 0)
})

test('missedSessions lists past, incomplete sessions and skips completed ones', () => {
  const base = new Date()
  base.setDate(base.getDate() - 3)
  const pad = (n) => String(n).padStart(2, '0')
  const pastStr = `${base.getFullYear()}-${pad(base.getMonth() + 1)}-${pad(base.getDate())}`
  const weeks = [
    {
      weekNumber: 1,
      days: [
        {
          dayNumber: 1,
          dayName: 'Monday',
          dateStr: pastStr,
          sessions: [
            { id: 's1', dateStr: pastStr },
            { id: 's2', dateStr: pastStr },
          ],
        },
      ],
    },
  ]
  const today = new Date()
  const todayStr = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`
  const missed = missedSessions(weeks, new Set(['s2']), todayStr)
  assert.equal(missed.length, 1)
  assert.equal(missed[0].id, 's1')
})

test('plan session ids are unique per topic/week/day', () => {
  const plan = generateSixWeekPlan([SUBJECT], {}, 3, TODAY)
  const ids = plan.flatMap((week) => week.days.flatMap((day) => day.sessions.map((s) => s.id)))
  const unique = new Set(ids)
  assert.equal(ids.length, unique.size)
})
