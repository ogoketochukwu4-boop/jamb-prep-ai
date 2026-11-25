import { useMemo } from 'react'
import { useStore } from '../state/useStore.jsx'
import { GET_SUBJECT_TOPICS } from '../data/fullSyllabus.js'
import {
  TOPIC_STATE_META,
  dueRevisionTopics,
  normalizeTopicState,
  readinessFromCounts,
  topicCounts,
} from '../lib/progress.js'
import { buildDailyFocus } from '../lib/recommendations.js'
import { revisionStatus } from '../lib/revision.js'
import {
  IconAlertTriangle,
  IconBookOpen,
  IconCalendar,
  IconCheckCircle,
  IconChevronRight,
  IconClock,
  IconFlame,
  IconMonitor,
  IconTarget,
} from '../components/Icons.jsx'

const DAY_MS = 24 * 60 * 60 * 1000

function daysUntil(dateString) {
  if (!dateString) return null
  const target = new Date(`${dateString}T00:00:00`)
  if (Number.isNaN(target.getTime())) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.max(0, Math.ceil((target - today) / DAY_MS))
}

function startOfDay(date) {
  const copy = new Date(date)
  copy.setHours(0, 0, 0, 0)
  return copy.getTime()
}

export default function Dashboard({ onNavigate, onOpenSubjectSelector, onOpenLesson, onOpenPractice }) {
  const { settings, states, activeSubjects, activeTopics, attempts, sessions } = useStore()

  const daysLeft = daysUntil(settings.examDate)
  const counts = useMemo(() => topicCounts(activeTopics, states), [activeTopics, states])
  const readiness = useMemo(() => readinessFromCounts(counts), [counts])

  const focus = useMemo(
    () =>
      buildDailyFocus({
        activeSubjects,
        activeTopics,
        states,
        settings,
      }),
    [activeSubjects, activeTopics, states, settings],
  )

  const dueTopics = useMemo(
    () => dueRevisionTopics(activeTopics, states).slice(0, 4),
    [activeTopics, states],
  )

  const continueTopic = useMemo(() => {
    const lastId = settings.lastActivity?.topicId
    const candidate = lastId ? activeTopics.find((topic) => topic.id === lastId) : null
    return candidate || focus.topic || null
  }, [settings.lastActivity, activeTopics, focus.topic])

  const weekly = useMemo(() => {
    const since = Date.now() - 6 * DAY_MS
    const days = new Set()
    for (const attempt of attempts || []) {
      if ((attempt.answeredAt || 0) >= since) {
        days.add(startOfDay(attempt.answeredAt))
      }
    }
    for (const session of sessions || []) {
      if (session.status === 'completed' && (session.completedAt || session.updatedAt) >= since) {
        days.add(startOfDay(session.completedAt || session.updatedAt))
      }
    }
    const minutes = (attempts || []).filter((attempt) => (attempt.answeredAt || 0) >= since).length * 1.2
    return {
      days: days.size,
      attempts: (attempts || []).filter((attempt) => (attempt.answeredAt || 0) >= since).length,
      minutes: Math.round(minutes),
    }
  }, [attempts, sessions])

  const greeting = (() => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 17) return 'Good afternoon'
    return 'Good evening'
  })()

  const focusMeta = focus.topic ? TOPIC_STATE_META[focus.state.status] : null

  return (
    <div className="screen">
      {/* Greeting and countdown */}
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm text-slate-400">
            {greeting}, {settings.name || 'Candidate'}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-100 sm:text-3xl">
            One clear next step.
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-400">
            {settings.targetCourse} at {settings.targetInstitution}
            {daysLeft !== null ? ` · ${daysLeft} days to your exam` : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSubjectSelector}
          className="flex flex-wrap items-center gap-1.5 self-start rounded-xl border border-white/[0.07] bg-white/[0.025] px-2.5 py-2 text-left transition hover:border-white/15 sm:self-auto"
        >
          {activeSubjects.map((subject) => (
            <span
              key={subject.id}
              className={`rounded-md px-1.5 py-0.5 text-xs font-medium ${subject.badge}`}
            >
              {subject.short}
            </span>
          ))}
          <span className="ml-1 text-xs text-slate-500">Change</span>
        </button>
      </section>

      {/* Today's focus */}
      <section className="overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.025]">
        <div className="border-b border-white/[0.06] px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
              <IconTarget className="h-4 w-4 text-[#b6d1c2]" />
              Today's focus
            </div>
            <span className="text-xs text-slate-500">
              About {focus.minutes} minutes · {settings.dailyStudyHours || 3}h target
            </span>
          </div>
        </div>

        {focus.topic ? (
          <div className="space-y-5 px-5 py-5 sm:px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${TOPIC_STATE_META[focus.state.status].bgClass} ${TOPIC_STATE_META[focus.state.status].textClass}`}>
                    {focusMeta.label}
                  </span>
                  <span className="font-mono text-xs text-slate-500">{focus.topic.id}</span>
                  <span className="text-xs text-slate-500">
                    {activeSubjects.find((subject) => subject.id === focus.topic.subjectId)?.name}
                  </span>
                </div>
                <h2 className="mt-2 text-lg font-semibold tracking-tight text-slate-100 sm:text-xl">
                  {focus.topic.title}
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-400">
                  {focus.reason}
                </p>
              </div>

              <div className="flex shrink-0 flex-col gap-2 sm:w-44">
                {onOpenLesson && (
                  <button
                    type="button"
                    onClick={() => onOpenLesson(focus.topic.id)}
                    className="btn-primary w-full"
                  >
                    <IconBookOpen className="h-4 w-4" />
                    Start learning
                  </button>
                )}
                {onOpenPractice && (
                  <button
                    type="button"
                    onClick={() => onOpenPractice(focus.topic.id)}
                    className="btn-secondary w-full"
                  >
                    <IconCheckCircle className="h-4 w-4" />
                    Practise now
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {focus.activities.map((activity, index) => (
                <div
                  key={activity.key}
                  className="rounded-xl border border-white/[0.06] bg-[#0e1319]/60 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-200">
                      {index + 1}. {activity.label}
                    </span>
                    <span className="text-xs text-slate-500">{activity.minutes}m</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{activity.detail}</p>
                </div>
              ))}
            </div>

            {focus.alternatives.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-4">
                <span className="text-xs text-slate-500">If you want a change</span>
                {focus.alternatives.map((alternative) => (
                  <button
                    key={alternative.topic.id}
                    type="button"
                    onClick={() => onOpenLesson?.(alternative.topic.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.06] bg-white/[0.02] px-2 py-1 text-xs text-slate-400 transition hover:border-white/15 hover:text-slate-200"
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${TOPIC_STATE_META[alternative.state.status].dotClass}`}
                    />
                    {alternative.topic.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="px-5 py-8 text-center sm:px-6">
            <p className="text-sm font-medium text-slate-200">You have no topics left to start.</p>
            <p className="mt-1 text-sm text-slate-500">
              Keep everything fresh with a timed mock, or review a subject you have not seen in a
              while.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('cbt')}
              className="btn-primary mt-4"
            >
              Take a mock
            </button>
          </div>
        )}
      </section>

      {/* Quiet metrics */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          {
            label: 'Weighted readiness',
            value: `${readiness.verifiedPercent}%`,
            hint: `${counts.mastered} verified mastered`,
            icon: IconTarget,
          },
          {
            label: 'Due for revision',
            value: counts.dueRevision,
            hint: counts.dueRevision ? 'clear these first' : 'nothing overdue',
            icon: IconClock,
          },
          {
            label: 'This week',
            value: `${weekly.days}/7`,
            hint: `${weekly.attempts} questions answered`,
            icon: IconFlame,
          },
          {
            label: 'Exam runway',
            value: daysLeft ?? '—',
            hint: daysLeft !== null ? 'days remaining' : 'set exam date',
            icon: IconCalendar,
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
              <p className="text-xs text-slate-500">{metric.hint}</p>
            </div>
          )
        })}
      </section>

      {/* Revision due */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-100">Revision due</h2>
            <span className="text-xs text-slate-500">{counts.dueRevision} total</span>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-slate-400">
            Short reviews now are cheaper than relearning later.
          </p>

          {dueTopics.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-white/[0.08] px-4 py-7 text-center">
              <p className="text-sm text-slate-400">Nothing is due today.</p>
              <p className="mt-1 text-xs text-slate-500">
                Complete a lesson or drill to schedule your first review.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-1.5">
              {dueTopics.map(({ topic, state }) => {
                const status = revisionStatus(state)
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => onOpenLesson?.(topic.id)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#0e1319]/50 px-3 py-2.5 text-left transition hover:border-white/15"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm text-slate-200">{topic.title}</span>
                      <span className="text-xs text-slate-500">{status.label}</span>
                    </span>
                    <IconChevronRight className="h-4 w-4 shrink-0 text-slate-600" />
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-100">Continue learning</h2>
            <span className="text-xs text-slate-500">where you left off</span>
          </div>

          {continueTopic ? (
            <button
              type="button"
              onClick={() => onOpenLesson?.(continueTopic.id)}
              className="mt-4 flex w-full items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#0e1319]/50 px-3.5 py-3 text-left transition hover:border-white/15"
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-slate-200">
                  {continueTopic.title}
                </span>
                <span className="text-xs text-slate-500">
                  {normalizeTopicState(continueTopic.id, states[continueTopic.id]).selfStatus ===
                  'untriaged'
                    ? 'Not started yet'
                    : 'Pick up from your last visit'}
                </span>
              </span>
              <IconChevronRight className="h-4 w-4 shrink-0 text-slate-600" />
            </button>
          ) : (
            <p className="mt-4 text-sm text-slate-500">Open a lesson to begin.</p>
          )}

          <div className="mt-4 border-t border-white/[0.06] pt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Syllabus classified</span>
              <span className="text-slate-300">{readiness.classifiedPercent}%</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
              <div
                className="h-full rounded-full bg-[#a7c4b4]/60"
                style={{ width: `${readiness.classifiedPercent}%` }}
              />
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Readiness weights verified mastery at 100%, review at 50%, and learning at 25%. It is
              not a prediction of your UTME score.
            </p>
          </div>
        </div>
      </section>

      {/* Subjects */}
      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-100">Your subjects</h2>
          <button
            type="button"
            onClick={() => onNavigate('syllabus')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#b6d1c2] transition hover:text-[#d7e8de]"
          >
            Open syllabus
            <IconChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="space-y-2.5">
          {activeSubjects.map((subject) => {
            const topics = GET_SUBJECT_TOPICS(subject.id)
            const subjectCounts = topicCounts(topics, states)
            const subjectReadiness = readinessFromCounts(subjectCounts)
            return (
              <button
                key={subject.id}
                type="button"
                onClick={() => onNavigate('syllabus')}
                className="w-full rounded-2xl border border-white/[0.07] bg-white/[0.022] px-4 py-3.5 text-left transition hover:border-white/15 hover:bg-white/[0.035]"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${subject.dot}`} />
                    <span className="truncate text-sm font-medium text-slate-200">
                      {subject.name}
                    </span>
                  </div>
                  <span className="shrink-0 text-xs text-slate-400">
                    {subjectCounts.mastered}/{subjectCounts.total} mastered
                  </span>
                </div>
                <div className="mt-2.5 flex h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
                  <div
                    style={{
                      width: `${(subjectCounts.mastered / (subjectCounts.total || 1)) * 100}%`,
                    }}
                    className="bg-emerald-400/60"
                  />
                  <div
                    style={{
                      width: `${(subjectCounts.needsReview / (subjectCounts.total || 1)) * 100}%`,
                    }}
                    className="bg-amber-400/55"
                  />
                  <div
                    style={{
                      width: `${(subjectCounts.learning / (subjectCounts.total || 1)) * 100}%`,
                    }}
                    className="bg-sky-400/40"
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                  <span>{subjectReadiness.verifiedPercent}% weighted</span>
                  <span>{subjectCounts.dueRevision} due</span>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Quick links */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          {
            label: 'Plan the week',
            hint: 'See what is scheduled and clear missed sessions.',
            icon: IconCalendar,
            view: 'planner',
          },
          {
            label: 'Take a CBT mock',
            hint: 'Timed exam conditions, verified questions only.',
            icon: IconMonitor,
            view: 'cbt',
          },
          {
            label: 'See your progress',
            hint: 'Mastery, accuracy, and study consistency.',
            icon: IconCheckCircle,
            view: 'analytics',
          },
        ].map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => onNavigate(item.view)}
              className="group flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.022] p-4 text-left transition hover:border-white/15 hover:bg-white/[0.035]"
            >
              <span className="rounded-lg border border-white/[0.07] bg-white/[0.03] p-2 text-slate-300">
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-1 text-sm font-medium text-slate-200">
                  {item.label}
                  <IconChevronRight className="h-3.5 w-3.5 text-slate-600 transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">
                  {item.hint}
                </span>
              </span>
            </button>
          )
        })}
      </section>

      {counts.assessed === 0 && (
        <section className="flex items-start gap-2.5 rounded-2xl border border-amber-400/20 bg-amber-400/[0.05] px-4 py-3">
          <IconAlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-200/80" />
          <p className="text-xs leading-relaxed text-amber-100/80">
            No practice evidence yet. Diagnosis and revision become useful after your first drill.
          </p>
        </section>
      )}
    </div>
  )
}
