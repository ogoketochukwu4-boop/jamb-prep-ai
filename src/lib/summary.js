import { SUBJECTS, TOPICS, SUBJECT_TOPICS, TOPIC_BY_ID } from '../data/syllabus.js'

const STATUS_WEIGHT = { ignorant: 3, untriaged: 3, shaky: 2, done: 1 }
const MASTERY_WEIGHT = { done: 1, shaky: 0.4, ignorant: 0, untriaged: 0 }
const SUBJECT_WEIGHT = { english: 1.3, maths: 1, physics: 1, chemistry: 1 }

const EMPTY_STATE = { status: 'untriaged', lastStudiedAt: null, nextReviewAt: null }

export function stateOf(states, topicId) {
  return states[topicId] || { ...EMPTY_STATE, topicId }
}

export function priorityOf(topic, state, now = Date.now()) {
  const base = (STATUS_WEIGHT[state.status] || 3) * (SUBJECT_WEIGHT[topic.subjectId] || 1)
  const neverStudied = state.lastStudiedAt ? 1 : 1.5
  const overdue = state.nextReviewAt && state.nextReviewAt <= now ? 1.5 : 1
  return base * neverStudied * overdue
}

export function dayDiff(fromISO, toISO) {
  const a = new Date(fromISO + 'T00:00:00')
  const b = new Date(toISO + 'T00:00:00')
  return Math.round((b - a) / 86400000)
}

export function todayISO() {
  const d = new Date()
  const off = d.getTimezoneOffset()
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10)
}

export function countdown(examDate) {
  const days = dayDiff(todayISO(), examDate)
  if (days > 0) return { days, label: `${days} day${days === 1 ? '' : 's'} to go`, past: false }
  if (days === 0) return { days: 0, label: 'Exam is today', past: false }
  return { days, label: 'Exam date has passed', past: true }
}

export function subjectStats(states, subjectId) {
  const topics = SUBJECT_TOPICS[subjectId]
  const counts = { done: 0, shaky: 0, ignorant: 0, untriaged: 0 }
  let mastery = 0

  for (const topic of topics) {
    const s = stateOf(states, topic.id)
    counts[s.status] = (counts[s.status] || 0) + 1
    mastery += MASTERY_WEIGHT[s.status] || 0
  }

  const total = topics.length
  return {
    subjectId,
    total,
    ...counts,
    masteryPct: total ? Math.round((mastery / total) * 100) : 0,
    projected: total ? Math.round((mastery / total) * 100) : 0,
    projectedIfShakyFixed: total
      ? Math.round(((counts.done + counts.shaky) / total) * 100)
      : 0,
  }
}

export function overallStats(states) {
  const perSubject = SUBJECTS.map((s) => subjectStats(states, s.id))
  const totals = perSubject.reduce(
    (acc, s) => ({
      total: acc.total + s.total,
      done: acc.done + s.done,
      shaky: acc.shaky + s.shaky,
      ignorant: acc.ignorant + s.ignorant,
      untriaged: acc.untriaged + s.untriaged,
      projected: acc.projected + s.projected,
      projectedIfShakyFixed: acc.projectedIfShakyFixed + s.projectedIfShakyFixed,
    }),
    { total: 0, done: 0, shaky: 0, ignorant: 0, untriaged: 0, projected: 0, projectedIfShakyFixed: 0 },
  )

  const ranked = [...perSubject].sort((a, b) => b.ignorant - a.ignorant)
  const biggestHole = ranked[0] && ranked[0].ignorant > 0 ? ranked[0] : null

  const startHere = TOPICS.map((topic) => ({
    topic,
    state: stateOf(states, topic.id),
  }))
    .filter(({ state }) => state.status === 'ignorant' || state.status === 'untriaged')
    .map((row) => ({ ...row, priority: priorityOf(row.topic, row.state) }))
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 10)

  return { perSubject, totals, biggestHole, startHere }
}

function pad(str, n) {
  const s = String(str)
  return s.length >= n ? s : s + ' '.repeat(n - s.length)
}

const TEXT_NAME = {
  english: 'English',
  maths: 'Maths',
  physics: 'Physics',
  chemistry: 'Chemistry',
}

export function buildSummaryText({ settings, states }) {
  const { perSubject, totals, biggestHole, startHere } = overallStats(states)
  const date = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  const header = `JAMB 2027 — ${date}`
  const projected = `Projected: ${totals.projected}/400  (target 300)`
  const ifFixed = `If all "Shaky" fixed: ${totals.projectedIfShakyFixed}/400`

  const rows = perSubject.map((s) => {
    const name = TEXT_NAME[s.subjectId] || s.subjectId
    return (
      pad(name, 11) +
      pad(s.done, 7) +
      pad(s.shaky, 7) +
      pad(s.ignorant, 10) +
      pad(s.untriaged, 11) +
      pad(s.masteryPct + '%', 8)
    )
  })

  const table = [
    pad('SUBJECT', 11) +
      pad('DONE', 7) +
      pad('SHAKY', 7) +
      pad('IGNORANT', 10) +
      pad('UNTRIAGED', 11) +
      'MASTERY',
    ...rows,
    pad('TOTAL', 11) +
      pad(totals.done, 7) +
      pad(totals.shaky, 7) +
      pad(totals.ignorant, 10) +
      pad(totals.untriaged, 11) +
      pad(Math.round((totals.projected / 400) * 100) + '%', 8),
  ].join('\n')

  const hole = biggestHole
    ? `Biggest hole: ${TEXT_NAME[biggestHole.subjectId]} (${biggestHole.ignorant} ignorant)`
    : ''

  const start = startHere.length
    ? `Start here: ${startHere.map(({ topic }) => `${topic.id} ${topic.title}`).join(', ')}`
    : 'Everything is triaged. Move to revision.'

  return [header, projected, ifFixed, '', table, '', hole, start].filter(Boolean).join('\n')
}

export function buildSummary({ settings, states }) {
  const stats = overallStats(states)
  return {
    ...stats,
    text: buildSummaryText({ settings, states }),
    counts: stats.totals,
  }
}

export function topicTitle(id) {
  return TOPIC_BY_ID[id]?.title || id
}
