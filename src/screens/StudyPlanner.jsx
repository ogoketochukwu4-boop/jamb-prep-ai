import { useMemo, useState } from 'react'
import { useStore } from '../state/useStore.jsx'
import { generateSixWeekPlan, missedSessions } from '../lib/timetableEngine.js'
import { syncStudyContext } from '../lib/cloud.js'
import {
  generatePlan,
  loadCachedPlan,
  saveCachedPlan,
  toPlanWeeks,
} from '../lib/aiClient.js'
import { SUBJECT_MAP } from '../data/jambCatalogue.js'
import {
  IconAlertTriangle,
  IconBrain,
  IconCalendar,
  IconCheck,
  IconChevronRight,
  IconClock,
  IconTarget,
} from '../components/Icons.jsx'

const DAY_MS = 24 * 60 * 60 * 1000

function todayString() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate(),
  ).padStart(2, '0')}`
}

function parseLocal(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''))
  if (!match) return null
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

function formatDate(dateStr) {
  const date = parseLocal(dateStr)
  if (!date) return dateStr
  return date.toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric', month: 'short' })
}

function dateDiffDays(a, b) {
  const left = parseLocal(a)
  const right = parseLocal(b)
  if (!left || !right) return 0
  return Math.round((left - right) / DAY_MS)
}

function applySessionOverrides(weeks, sessions) {
  const byId = new Map()
  for (const session of sessions || []) {
    if (!session?.id) continue
    const previous = byId.get(session.id)
    if (!previous || (session.updatedAt || 0) >= (previous.updatedAt || 0)) {
      byId.set(session.id, session)
    }
  }

  const extras = new Map()
  const nextWeeks = weeks.map((week) => ({
    ...week,
    days: week.days.map((day) => {
      const sessionsForDay = []
      for (const session of day.sessions) {
        const record = byId.get(session.id)
        const merged = record
          ? {
              ...session,
              status: record.status,
              completedAt: record.completedAt,
              rescheduledTo: record.rescheduledTo,
              originalDate: record.originalDate,
              updatedAt: record.updatedAt,
            }
          : { ...session, status: 'pending' }

        if (merged.status === 'rescheduled' && merged.rescheduledTo) {
          if (!extras.has(merged.rescheduledTo)) extras.set(merged.rescheduledTo, [])
          extras.get(merged.rescheduledTo).push(merged)
        } else {
          sessionsForDay.push(merged)
        }
      }
      return { ...day, sessions: sessionsForDay }
    }),
  }))

  return nextWeeks.map((week) => ({
    ...week,
    days: week.days.map((day) => ({
      ...day,
      sessions: [...day.sessions, ...(extras.get(day.dateStr) || [])],
    })),
  }))
}

export default function StudyPlanner({ onOpenTopicLesson, onOpenAccount }) {
  const { activeSubjects, states, settings, sessions, recordSession, authUser, updateSettings } =
    useStore()

  const planStartDate = settings.startDate || todayString()
  const [selectedWeek, setSelectedWeek] = useState(1)
  const [aiBusy, setAiBusy] = useState(false)
  const [aiError, setAiError] = useState(null)
  const [notice, setNotice] = useState(null)
  const [cachedAiPlan, setCachedAiPlan] = useState(() => loadCachedPlan(authUser?.id))
  const [planMode, setPlanMode] = useState(() =>
    loadCachedPlan(authUser?.id)?.plan?.weeks?.length ? 'ai' : 'local',
  )

  const localPlan = useMemo(
    () =>
      generateSixWeekPlan(
        activeSubjects,
        states,
        settings.dailyStudyHours || 3,
        planStartDate,
        { restDays: settings.restDays, examDate: settings.examDate },
      ),
    [activeSubjects, states, settings.dailyStudyHours, settings.restDays, settings.examDate, planStartDate],
  )

  const aiPlan = useMemo(() => {
    if (!cachedAiPlan?.plan?.weeks?.length) return []
    return toPlanWeeks(cachedAiPlan.plan, cachedAiPlan.startDate || planStartDate)
  }, [cachedAiPlan, planStartDate])

  const usingAi = planMode === 'ai' && aiPlan.length > 0
  const baseWeeks = usingAi ? aiPlan : localPlan

  const examDate = settings.examDate ? parseLocal(settings.examDate) : null
  const visibleWeeks = useMemo(() => {
    if (!examDate) return baseWeeks
    return baseWeeks
      .map((week) => ({
        ...week,
        days: week.days.filter((day) => {
          const date = parseLocal(day.dateStr)
          return date && date <= examDate
        }),
      }))
      .filter((week) => week.days.length > 0)
  }, [baseWeeks, examDate])

  const planWeeks = useMemo(
    () => applySessionOverrides(visibleWeeks, sessions),
    [visibleWeeks, sessions],
  )

  const completedIds = useMemo(
    () =>
      new Set(
        (sessions || [])
          .filter((session) => session.status === 'completed')
          .map((session) => session.id),
      ),
    [sessions],
  )

  const currentWeekData =
    planWeeks.find((week) => week.weekNumber === selectedWeek) || planWeeks[0] || null

  const allSessions = useMemo(
    () => planWeeks.flatMap((week) => week.days.flatMap((day) => day.sessions)),
    [planWeeks],
  )
  const missed = useMemo(
    () =>
      missedSessions(planWeeks, completedIds, todayString()).filter(
        (session) => session.day && !session.day.isRest,
      ),
    [planWeeks, completedIds],
  )

  const weekSessions = currentWeekData?.days.flatMap((day) => day.sessions) || []
  const weekDone = weekSessions.filter((session) => completedIds.has(session.id)).length
  const weekPercent = weekSessions.length
    ? Math.round((weekDone / weekSessions.length) * 100)
    : 0

  const nextFreeDate = (fromDate, occupiedDates) => {
    let cursor = parseLocal(fromDate) || new Date()
    for (let step = 0; step < 60; step += 1) {
      const candidate = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + step)
      const dateStr = `${candidate.getFullYear()}-${String(candidate.getMonth() + 1).padStart(
        2,
        '0',
      )}-${String(candidate.getDate()).padStart(2, '0')}`
      if (settings.restDays?.includes(candidate.getDay())) continue
      const load = occupiedDates.get(dateStr) || 0
      if (load < 2) return dateStr
    }
    return null
  }

  const buildOccupancy = (excludeId) => {
    const occupiedDates = new Map()
    for (const session of allSessions) {
      if (session.id === excludeId) continue
      if (completedIds.has(session.id)) continue
      occupiedDates.set(session.dateStr, (occupiedDates.get(session.dateStr) || 0) + 1)
    }
    return occupiedDates
  }

  const toggleSessionCompletion = (session) => {
    const isDone = completedIds.has(session.id)
    recordSession({
      ...session,
      id: session.id,
      status: isDone ? 'pending' : 'completed',
      completedAt: isDone ? null : Date.now(),
      updatedAt: Date.now(),
    })
    if (!isDone) setNotice('Session completed. Your revision dates will follow your practice.')
  }

  const rescheduleSession = (session) => {
    const target = nextFreeDate(
      session.dateStr < todayString() ? todayString() : session.dateStr,
      buildOccupancy(session.id),
    )
    if (!target) {
      setNotice('No free study day found in the next 60 days. Change a rest day in Settings.')
      return
    }
    recordSession({
      ...session,
      id: session.id,
      status: 'rescheduled',
      completedAt: null,
      originalDate: session.originalDate || session.dateStr,
      rescheduledTo: target,
      updatedAt: Date.now(),
    })
    setNotice(`Moved to ${formatDate(target)}. Nothing is lost.`)
  }

  const moveMissedSessions = () => {
    if (!missed.length) return
    const occupiedDates = buildOccupancy()
    let moved = 0
    for (const session of missed) {
      const target = nextFreeDate(todayString(), occupiedDates)
      if (!target) break
      occupiedDates.set(target, (occupiedDates.get(target) || 0) + 1)
      recordSession({
        ...session,
        id: session.id,
        status: 'rescheduled',
        completedAt: null,
        originalDate: session.originalDate || session.dateStr,
        rescheduledTo: target,
        updatedAt: Date.now(),
      })
      moved += 1
    }
    setNotice(
      moved
        ? `${moved} missed session${moved === 1 ? '' : 's'} moved into the next free study days.`
        : 'No free study days available.',
    )
  }

  const buildAiPlan = async () => {
    if (!authUser) {
      setAiError('Sign in to generate an AI study plan.')
      return
    }
    setAiBusy(true)
    setAiError(null)
    try {
      await syncStudyContext({
        userId: authUser.id,
        settings,
        subjectIds: activeSubjects.map((subject) => subject.id),
        states,
      })
      const result = await generatePlan({
        startDate: planStartDate,
        dailyMinutes: Math.round((settings.dailyStudyHours || 3) * 60),
      })
      const meta = {
        provider: result.provider,
        model: result.model,
        startDate: planStartDate,
        generatedAt: result.generatedAt || new Date().toISOString(),
      }
      saveCachedPlan(result.plan, meta, authUser.id)
      setCachedAiPlan({ plan: result.plan, ...meta })
      setPlanMode('ai')
      setSelectedWeek(1)
    } catch (error) {
      setAiError(error.message || 'AI plan generation failed. The local plan still works.')
    } finally {
      setAiBusy(false)
    }
  }

  const restartPlan = () => {
    updateSettings({ startDate: todayString() })
    setSelectedWeek(1)
    setNotice('Plan restarted from today.')
  }

  return (
    <div className="screen">
      <div className="screen-header">
        <div>
          <div className="eyebrow mb-2 border-[#a7c4b4]/20 bg-[#a7c4b4]/10 text-[#b6d1c2]">
            <IconCalendar className="h-3.5 w-3.5" />
            Plan
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-100 sm:text-2xl">
            A calm six-week plan
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-400">
            Daily sessions, real rest days, and missed work redistributed instead of stacked.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-xl border border-white/[0.07] bg-white/[0.022] px-3 py-2">
          <div className="text-right">
            <p className="text-xs text-slate-500">This week</p>
            <p className="text-sm font-semibold text-slate-100">{weekPercent}%</p>
          </div>
          <div className="h-8 w-px bg-white/[0.07]" />
          <div>
            <p className="text-xs text-slate-500">Done</p>
            <p className="text-sm font-semibold text-slate-100">
              {weekDone}/{weekSessions.length}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.022] p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-white/[0.07] bg-[#0e1319] p-0.5">
            <button
              type="button"
              onClick={() => setPlanMode('local')}
              className={`min-h-8 rounded-md px-3 text-xs font-medium transition ${
                planMode === 'local'
                  ? 'bg-white/[0.08] text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Local plan
            </button>
            <button
              type="button"
              onClick={() => setPlanMode('ai')}
              disabled={aiPlan.length === 0}
              className={`min-h-8 rounded-md px-3 text-xs font-medium transition disabled:opacity-40 ${
                planMode === 'ai'
                  ? 'bg-white/[0.08] text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              AI plan
            </button>
          </div>
          <span className="text-xs text-slate-500">
            {usingAi
              ? `Generated ${cachedAiPlan?.generatedAt ? new Date(cachedAiPlan.generatedAt).toLocaleDateString() : ''}${
                  cachedAiPlan?.model ? ` · ${cachedAiPlan.model}` : ''
                }`
              : 'Built on this device. Starts from your profile start date.'}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={restartPlan} className="btn-secondary text-xs">
            Restart from today
          </button>
          {authUser ? (
            <button
              type="button"
              onClick={buildAiPlan}
              disabled={aiBusy}
              className="btn-primary text-xs"
            >
              <IconBrain className="h-3.5 w-3.5" />
              {aiBusy ? 'Building…' : aiPlan.length ? 'Regenerate AI' : 'Generate AI plan'}
            </button>
          ) : (
            <button type="button" onClick={onOpenAccount} className="btn-secondary text-xs">
              Sign in for AI plan
            </button>
          )}
        </div>
      </div>

      {aiBusy && (
        <p className="flex items-center gap-2 text-xs text-slate-400">
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/[0.1] border-t-[#a7c4b4]" />
          Sequencing 42 days. The local plan stays available.
        </p>
      )}

      {aiError && (
        <div className="rounded-xl border border-rose-400/25 bg-rose-400/10 px-3 py-2 text-xs text-rose-200">
          {aiError}
        </div>
      )}

      {notice && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-[#a7c4b4]/20 bg-[#a7c4b4]/[0.07] px-3 py-2 text-xs text-[#d7e8de]">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="shrink-0 text-[#b6d1c2]/70 hover:text-[#d7e8de]"
          >
            Dismiss
          </button>
        </div>
      )}

      {missed.length > 0 && (
        <section className="flex flex-col gap-3 rounded-2xl border border-amber-400/20 bg-amber-400/[0.05] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2">
            <IconAlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-200/80" />
            <p className="text-xs leading-relaxed text-amber-100/80">
              {missed.length} session{missed.length === 1 ? '' : 's'} from earlier days are still
              pending. Nothing is deleted — move them to the next free study days.
            </p>
          </div>
          <button
            type="button"
            onClick={moveMissedSessions}
            className="btn-secondary shrink-0 self-start text-xs sm:self-auto"
          >
            Move to free days
          </button>
        </section>
      )}

      {planWeeks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/[0.08] px-5 py-12 text-center">
          <p className="text-sm font-medium text-slate-200">No study days before your exam date.</p>
          <p className="mt-1 text-sm text-slate-500">Update the exam date in Settings.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {planWeeks.map((week) => {
              const sessionsInWeek = week.days.flatMap((day) => day.sessions)
              const done = sessionsInWeek.filter((session) => completedIds.has(session.id)).length
              const percent = sessionsInWeek.length
                ? Math.round((done / sessionsInWeek.length) * 100)
                : 0
              return (
                <button
                  key={week.weekNumber}
                  type="button"
                  onClick={() => setSelectedWeek(week.weekNumber)}
                  className={`rounded-xl border p-2.5 text-left transition ${
                    currentWeekData?.weekNumber === week.weekNumber
                      ? 'border-[#a7c4b4]/35 bg-[#a7c4b4]/[0.07]'
                      : 'border-white/[0.07] bg-white/[0.022] hover:border-white/15'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-medium text-slate-200">W{week.weekNumber}</span>
                    <span className="text-xs text-slate-500">{percent}%</span>
                  </div>
                  <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/[0.05]">
                    <div
                      className="h-full rounded-full bg-[#a7c4b4]/60"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </button>
              )
            })}
          </div>

          <section className="rounded-2xl border border-white/[0.07] bg-white/[0.022] px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-100">{currentWeekData?.title}</h2>
              <span className="text-xs text-slate-500">
                {currentWeekData?.days.length} days · {weekSessions.length} sessions
              </span>
            </div>
          </section>

          <div className="space-y-3">
            {currentWeekData?.days.map((day) => {
              const isToday = day.dateStr === todayString()
              const dateDiff = dateDiffDays(day.dateStr, todayString())
              return (
                <section
                  key={day.dateStr}
                  className={`overflow-hidden rounded-2xl border ${
                    isToday
                      ? 'border-[#a7c4b4]/30 bg-[#a7c4b4]/[0.04]'
                      : 'border-white/[0.07] bg-white/[0.022]'
                  }`}
                >
                  <header className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-200">{day.dayName}</span>
                      <span className="text-xs text-slate-500">{formatDate(day.dateStr)}</span>
                      {isToday && (
                        <span className="rounded-md bg-[#a7c4b4]/10 px-1.5 py-0.5 text-xs text-[#d7e8de]">
                          Today
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-500">
                      {day.isRest
                        ? 'Rest day'
                        : `${day.sessions.length} session${day.sessions.length === 1 ? '' : 's'}`}
                    </span>
                  </header>

                  {day.isRest ? (
                    <p className="px-4 py-4 text-sm text-slate-500">
                      Rest is part of the plan. Nothing scheduled.
                    </p>
                  ) : day.sessions.length === 0 ? (
                    <p className="px-4 py-4 text-sm text-slate-500">
                      No sessions left for this day.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-2.5 p-3 sm:grid-cols-2">
                      {day.sessions.map((session) => {
                        const subject = SUBJECT_MAP[session.subjectId]
                        const isDone = completedIds.has(session.id)
                        const isMoved = session.status === 'rescheduled'
                        const isOverdue = !isDone && !isMoved && dateDiff < 0

                        return (
                          <article
                            key={`${session.id}-${session.dateStr}`}
                            className={`flex flex-col justify-between rounded-xl border p-3.5 ${
                              isDone
                                ? 'border-emerald-400/20 bg-emerald-400/[0.04]'
                                : isMoved
                                ? 'border-amber-400/20 bg-amber-400/[0.04]'
                                : 'border-white/[0.07] bg-[#0e1319]/60'
                            }`}
                          >
                            <div>
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="flex items-center gap-1.5 text-xs text-slate-400">
                                  <span
                                    className={`h-1.5 w-1.5 rounded-full ${
                                      subject?.dot || 'bg-slate-500'
                                    }`}
                                  />
                                  {subject?.name || session.subjectId}
                                </span>
                                <span className="text-xs text-slate-500">
                                  {session.durationMinutes}m
                                </span>
                              </div>

                              <h3 className="mt-1.5 text-sm font-medium leading-snug text-slate-200">
                                {session.topicTitle}
                              </h3>

                              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                <span className="rounded-md bg-white/[0.05] px-1.5 py-0.5">
                                  {session.sessionType === 'mock'
                                    ? 'Timed check'
                                    : session.sessionType === 'revision'
                                    ? 'Revision'
                                    : 'New topic'}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <IconTarget className="h-3 w-3" />
                                  {session.targetQuestions} questions
                                </span>
                                {isMoved && (
                                  <span className="text-amber-200/80">
                                    Moved{day.dateStr !== session.originalDate ? '' : ''}
                                  </span>
                                )}
                                {isOverdue && <span className="text-amber-200/80">Overdue</span>}
                              </div>
                            </div>

                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5">
                              <button
                                type="button"
                                onClick={() => toggleSessionCompletion(session)}
                                className={`inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition ${
                                  isDone
                                    ? 'bg-[#a7c4b4]/15 text-[#d7e8de]'
                                    : 'bg-white/[0.05] text-slate-300 hover:bg-white/[0.08] hover:text-slate-100'
                                }`}
                              >
                                <IconCheck className="h-3.5 w-3.5" />
                                {isDone ? 'Completed' : 'Mark done'}
                              </button>

                              <div className="flex items-center gap-1.5">
                                {session.topicId && session.topicId !== 'weekly-check' && onOpenTopicLesson && (
                                  <button
                                    type="button"
                                    onClick={() => onOpenTopicLesson(session.topicId)}
                                    className="inline-flex min-h-8 items-center gap-1 rounded-lg px-2 text-xs text-slate-400 transition hover:text-slate-200"
                                  >
                                    Learn
                                    <IconChevronRight className="h-3.5 w-3.5" />
                                  </button>
                                )}
                                {!isDone && (
                                  <button
                                    type="button"
                                    onClick={() => rescheduleSession(session)}
                                    className="inline-flex min-h-8 items-center gap-1 rounded-lg px-2 text-xs text-slate-400 transition hover:text-amber-200"
                                  >
                                    <IconClock className="h-3.5 w-3.5" />
                                    {isMoved ? 'Move again' : 'Move'}
                                  </button>
                                )}
                              </div>
                            </div>
                          </article>
                        )
                      })}
                    </div>
                  )}
                </section>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
