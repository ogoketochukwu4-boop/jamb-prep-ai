import { useMemo } from 'react'
import { useStore } from '../state/useStore.jsx'
import { GET_SUBJECT_TOPICS } from '../data/fullSyllabus.js'
import {
  TOPIC_STATE_META,
  normalizeTopicState,
  readinessFromCounts,
  topicCounts,
} from '../lib/progress.js'
import {
  IconAward,
  IconCheckCircle,
  IconClock,
  IconMonitor,
  IconTarget,
} from '../components/Icons.jsx'

const DAY_MS = 24 * 60 * 60 * 1000

function dayKey(timestamp) {
  const date = new Date(timestamp)
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
}

function dayLabel(timestamp) {
  return new Date(timestamp).toLocaleDateString('en-NG', {
    weekday: 'short',
    day: 'numeric',
  })
}

export default function AnalyticsDashboard({ onNavigateToSyllabus, onNavigateToCBT }) {
  const { activeSubjects, activeTopics, states, mocks, sessions, attempts } = useStore()

  const counts = useMemo(() => topicCounts(activeTopics, states), [activeTopics, states])
  const readiness = useMemo(() => readinessFromCounts(counts), [counts])

  const subjectRows = useMemo(
    () =>
      activeSubjects.map((subject) => {
        const topics = GET_SUBJECT_TOPICS(subject.id)
        const subjectCounts = topicCounts(topics, states)
        return {
          subject,
          topics,
          counts: subjectCounts,
          readiness: readinessFromCounts(subjectCounts),
        }
      }),
    [activeSubjects, states],
  )

  const attemptStats = useMemo(() => {
    const valid = (attempts || []).filter((attempt) => attempt?.answeredAt)
    const correct = valid.filter((attempt) => attempt.correct).length
    const answered = valid.length
    const accuracy = answered ? Math.round((correct / answered) * 100) : null

    const byDay = new Map()
    for (let offset = 13; offset >= 0; offset -= 1) {
      const timestamp = Date.now() - offset * DAY_MS
      byDay.set(dayKey(timestamp), { timestamp, total: 0, correct: 0 })
    }
    for (const attempt of valid) {
      const key = dayKey(attempt.answeredAt)
      const bucket = byDay.get(key)
      if (bucket) {
        bucket.total += 1
        if (attempt.correct) bucket.correct += 1
      }
    }

    const recent = valid.slice(0, 20).reverse()
    return {
      answered,
      correct,
      accuracy,
      days: [...byDay.values()],
      recentAccuracy: recent.length
        ? Math.round((recent.filter((attempt) => attempt.correct).length / recent.length) * 100)
        : null,
    }
  }, [attempts])

  const consistency = useMemo(() => {
    const activeDays = new Set()
    for (const attempt of attempts || []) {
      if (attempt?.answeredAt) activeDays.add(dayKey(attempt.answeredAt))
    }
    for (const session of sessions || []) {
      if (session.status === 'completed') {
        activeDays.add(dayKey(session.completedAt || session.updatedAt || Date.now()))
      }
    }

    const weeks = []
    for (let offset = 5; offset >= 0; offset -= 1) {
      const start = new Date()
      start.setHours(0, 0, 0, 0)
      start.setDate(start.getDate() - offset * 7)
      let active = 0
      for (let day = 0; day < 7; day += 1) {
        const date = new Date(start)
        date.setDate(start.getDate() + day)
        if (activeDays.has(dayKey(date.getTime()))) active += 1
      }
      weeks.push({ label: offset === 0 ? 'This week' : `${offset}w ago`, active })
    }
    return { weeks, activeDays: activeDays.size }
  }, [attempts, sessions])

  const mockTrend = useMemo(() => {
    return [...(mocks || [])]
      .filter((mock) => mock?.totalScore != null)
      .sort((a, b) => new Date(a.submittedAt || 0) - new Date(b.submittedAt || 0))
      .slice(-6)
  }, [mocks])

  const revision = useMemo(() => {
    const now = Date.now()
    let scheduled = 0
    let due = 0
    let masteredWithReview = 0
    for (const topic of activeTopics) {
      const state = normalizeTopicState(topic.id, states[topic.id])
      if (state.nextReviewAt) scheduled += 1
      if (state.nextReviewAt && state.nextReviewAt <= now) due += 1
      if (state.verifiedMastered && state.revisionCount > 0) masteredWithReview += 1
    }
    return { scheduled, due, masteredWithReview }
  }, [activeTopics, states])

  const completedSessions = (sessions || []).filter((session) => session.status === 'completed').length
  const maxDayAttempts = Math.max(1, ...attemptStats.days.map((day) => day.total))

  return (
    <div className="screen">
      <div>
        <div className="eyebrow mb-2 border-[#a7c4b4]/20 bg-[#a7c4b4]/10 text-[#b6d1c2]">
          <IconAward className="h-3.5 w-3.5" />
          Progress
        </div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-100 sm:text-2xl">
          What the evidence says
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-400">
          Readiness, accuracy, revision, and consistency — measured from your own work.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            label: 'Weighted readiness',
            value: `${readiness.verifiedPercent}%`,
            hint: 'mastery 100% · review 50% · learning 25%',
            icon: IconTarget,
          },
          {
            label: 'Verified mastery',
            value: `${readiness.masteryPercent}%`,
            hint: `${counts.mastered} of ${counts.total} topics`,
            icon: IconCheckCircle,
          },
          {
            label: 'Practice accuracy',
            value: attemptStats.accuracy === null ? '—' : `${attemptStats.accuracy}%`,
            hint: attemptStats.accuracy === null ? 'no attempts yet' : `${attemptStats.answered} answers`,
            icon: IconAward,
          },
          {
            label: 'Study sessions',
            value: completedSessions,
            hint: `${consistency.activeDays} active days`,
            icon: IconClock,
          },
        ].map((metric) => {
          const Icon = metric.icon
          return (
            <div
              key={metric.label}
              className="rounded-2xl border border-white/[0.07] bg-white/[0.022] p-3.5"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs text-slate-500">{metric.label}</span>
                <Icon className="h-3.5 w-3.5 text-slate-600" />
              </div>
              <p className="mt-1.5 text-xl font-semibold tracking-tight text-slate-100">
                {metric.value}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{metric.hint}</p>
            </div>
          )
        })}
      </div>

      <section className="rounded-2xl border border-white/[0.07] bg-white/[0.022] p-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">Mastery distribution</h2>
            <p className="mt-0.5 text-sm text-slate-400">
              Self-report says what you studied. Evidence decides what is mastered.
            </p>
          </div>
          <span className="text-xs text-slate-500">{counts.assessed} topics with evidence</span>
        </div>

        <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-white/[0.05]">
          {[
            { key: 'mastered', count: counts.mastered, className: 'bg-emerald-400/65' },
            { key: 'needs_review', count: counts.needsReview, className: 'bg-amber-400/60' },
            { key: 'learning', count: counts.learning, className: 'bg-sky-400/45' },
            { key: 'not_started', count: counts.notStarted, className: 'bg-slate-600/60' },
          ].map((segment) => (
            <div
              key={segment.key}
              className={segment.className}
              style={{ width: `${(segment.count / (counts.total || 1)) * 100}%` }}
            />
          ))}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { key: 'mastered', label: 'Mastered', count: counts.mastered },
            { key: 'needs_review', label: 'Needs review', count: counts.needsReview },
            { key: 'learning', label: 'Learning', count: counts.learning },
            { key: 'not_started', label: 'Not started', count: counts.notStarted },
          ].map((item) => {
            const meta = TOPIC_STATE_META[item.key]
            return (
              <div key={item.key} className="flex items-center gap-2 text-xs">
                <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                <span className="text-slate-400">{item.label}</span>
                <span className="ml-auto text-slate-300">{item.count}</span>
              </div>
            )
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-white/[0.07] bg-white/[0.022] p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-100">Practice over 14 days</h2>
            <span className="text-xs text-slate-500">
              {attemptStats.recentAccuracy === null
                ? 'no data'
                : `${attemptStats.recentAccuracy}% recent`}
            </span>
          </div>

          {attemptStats.answered === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-white/[0.08] px-4 py-8 text-center">
              <p className="text-sm text-slate-400">No practice attempts yet.</p>
              <p className="mt-1 text-xs text-slate-500">
                Complete a topic drill to start the trend.
              </p>
            </div>
          ) : (
            <div className="mt-5 flex h-28 items-end gap-1">
              {attemptStats.days.map((day) => {
                const height = Math.round((day.total / maxDayAttempts) * 100)
                return (
                  <div
                    key={day.timestamp}
                    className="group flex h-full flex-1 flex-col justify-end"
                    title={`${dayLabel(day.timestamp)}: ${day.total} answered, ${day.correct} correct`}
                  >
                    <div
                      className="min-h-[2px] rounded-t bg-[#a7c4b4]/55 transition-colors group-hover:bg-[#a7c4b4]/80"
                      style={{ height: `${Math.max(2, height)}%` }}
                    />
                  </div>
                )
              })}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-white/[0.07] bg-white/[0.022] p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-100">Consistency</h2>
            <span className="text-xs text-slate-500">active days per week</span>
          </div>
          <div className="mt-4 space-y-2.5">
            {consistency.weeks.map((week) => (
              <div key={week.label} className="flex items-center gap-3">
                <span className="w-16 shrink-0 text-xs text-slate-500">{week.label}</span>
                <div className="flex flex-1 gap-1">
                  {Array.from({ length: 7 }).map((_, day) => (
                    <span
                      key={day}
                      className={`h-2 flex-1 rounded-full ${
                        day < week.active ? 'bg-[#a7c4b4]/60' : 'bg-white/[0.05]'
                      }`}
                    />
                  ))}
                </div>
                <span className="w-8 text-right text-xs text-slate-400">{week.active}/7</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            Consistency counts days with a practice answer or a completed study session.
          </p>
        </section>
      </div>

      <section className="rounded-2xl border border-white/[0.07] bg-white/[0.022] p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-100">Subject readiness</h2>
          <button
            type="button"
            onClick={onNavigateToSyllabus}
            className="text-xs font-medium text-[#b6d1c2] transition hover:text-[#d7e8de]"
          >
            Open syllabus →
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {subjectRows.map((row) => (
            <div key={row.subject.id}>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="flex min-w-0 items-center gap-2">
                  <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${row.subject.dot}`} />
                  <span className="truncate text-slate-300">{row.subject.name}</span>
                </span>
                <span className="shrink-0 text-slate-400">
                  {row.readiness.verifiedPercent}% weighted · {row.counts.mastered}/
                  {row.counts.total} mastered
                </span>
              </div>
              <div className="mt-1.5 flex h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
                <div
                  className="bg-emerald-400/60"
                  style={{ width: `${(row.counts.mastered / (row.counts.total || 1)) * 100}%` }}
                />
                <div
                  className="bg-amber-400/55"
                  style={{ width: `${(row.counts.needsReview / (row.counts.total || 1)) * 100}%` }}
                />
                <div
                  className="bg-sky-400/40"
                  style={{ width: `${(row.counts.learning / (row.counts.total || 1)) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-white/[0.07] bg-white/[0.022] p-5">
          <h2 className="text-sm font-semibold text-slate-100">Revision</h2>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              { label: 'Scheduled', value: revision.scheduled },
              { label: 'Due now', value: revision.due },
              { label: 'Reviewed', value: revision.masteredWithReview },
            ].map((item) => (
              <div key={item.label} className="rounded-xl bg-[#0e1319]/70 p-2.5 text-center">
                <p className="text-lg font-semibold text-slate-100">{item.value}</p>
                <p className="text-xs text-slate-500">{item.label}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            Reviews are spaced at 1, 3, 7, 14, and 30 days. Weak performance brings the next review
            forward.
          </p>
        </section>

        <section className="rounded-2xl border border-white/[0.07] bg-white/[0.022] p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-100">Mock score trend</h2>
            <button
              type="button"
              onClick={onNavigateToCBT}
              className="text-xs font-medium text-[#b6d1c2] transition hover:text-[#d7e8de]"
            >
              New paper →
            </button>
          </div>

          {mockTrend.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-white/[0.08] px-4 py-8 text-center">
              <IconMonitor className="mx-auto h-5 w-5 text-slate-600" />
              <p className="mt-2 text-sm text-slate-400">No complete papers yet.</p>
              <p className="mt-1 text-xs text-slate-500">
                Full mocks appear here once enough verified questions exist.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-2">
              {mockTrend.map((mock, index) => (
                <div
                  key={mock.id || index}
                  className="flex items-center justify-between gap-2 rounded-lg bg-[#0e1319]/70 px-3 py-2 text-xs"
                >
                  <span className="text-slate-400">
                    {new Date(mock.submittedAt || Date.now()).toLocaleDateString()}
                  </span>
                  <span className="text-slate-500">
                    {mock.totalCorrect}/{mock.totalQuestions} correct
                  </span>
                  <span className="font-medium text-slate-200">
                    {mock.totalScore}/{mock.maxScore}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
