import { useState, useMemo } from 'react'
import { useStore } from '../state/useStore.jsx'
import { generateSixWeekPlan } from '../lib/timetableEngine.js'
import {
  generatePlan,
  loadCachedPlan,
  saveCachedPlan,
  toPlanWeeks,
} from '../lib/aiClient.js'
import { syncStudyContext } from '../lib/cloud.js'
import { SUBJECT_MAP } from '../data/jambCatalogue.js'
import {
  IconCalendar,
  IconCheck,
  IconClock,
  IconChevronRight,
  IconChevronLeft,
  IconFlame,
  IconTarget,
  IconBrain,
} from '../components/Icons.jsx'

export default function StudyPlanner({ onOpenTopicLesson, onOpenAccount }) {
  const {
    activeSubjects,
    states,
    settings,
    sessions,
    recordSession,
    authUser,
  } = useStore()

  const [selectedWeek, setSelectedWeek] = useState(1)
  const [rescheduledMap, setRescheduledMap] = useState({})
  const [cachedAiPlan, setCachedAiPlan] = useState(() => loadCachedPlan())
  const [planMode, setPlanMode] = useState(() =>
    loadCachedPlan()?.plan?.weeks?.length ? 'ai' : 'local',
  )
  const [aiBusy, setAiBusy] = useState(false)
  const [aiError, setAiError] = useState(null)

  // Generate full 6-week plan
  // New plans start from today, so day 1 is the current day of the week.
  const planStartDate = new Date().toISOString().slice(0, 10)

  const localPlanWeeks = useMemo(() => {
    return generateSixWeekPlan(
      activeSubjects,
      states,
      settings.dailyStudyHours || 3,
      planStartDate
    )
  }, [activeSubjects, states, settings.dailyStudyHours, planStartDate])

  const aiPlanWeeks = useMemo(() => {
    if (!cachedAiPlan?.plan?.weeks?.length) return []
    return toPlanWeeks(cachedAiPlan.plan, cachedAiPlan.startDate || planStartDate)
  }, [cachedAiPlan, planStartDate])

  const usingAi = planMode === 'ai' && aiPlanWeeks.length > 0
  const planWeeks = usingAi ? aiPlanWeeks : localPlanWeeks
  const currentWeekData = planWeeks.find((w) => w.weekNumber === selectedWeek) ||
    planWeeks[0] || { title: 'No plan yet', days: [] }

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
      const cached = {
        plan: result.plan,
        provider: result.provider,
        model: result.model,
        startDate: planStartDate,
        generatedAt: result.generatedAt || new Date().toISOString(),
      }
      saveCachedPlan(result.plan, {
        provider: result.provider,
        model: result.model,
        startDate: planStartDate,
        generatedAt: cached.generatedAt,
      })
      setCachedAiPlan(cached)
      setPlanMode('ai')
      setSelectedWeek(1)
    } catch (error) {
      setAiError(error.message || 'AI plan generation failed.')
    } finally {
      setAiBusy(false)
    }
  }

  // Track completed session IDs from store
  const completedIds = useMemo(() => {
    return new Set(sessions.filter((s) => s.status === 'completed').map((s) => s.id))
  }, [sessions])

  const toggleSessionCompletion = (sessionId, sessionData) => {
    const isDone = completedIds.has(sessionId)
    recordSession({
      ...sessionData,
      id: sessionId,
      status: isDone ? 'pending' : 'completed',
      completedAt: isDone ? null : Date.now(),
    })
  }

  const markRescheduled = (sessionId) => {
    setRescheduledMap((prev) => ({
      ...prev,
      [sessionId]: true,
    }))
  }

  // Calculate week stats
  const totalWeekSessions = currentWeekData.days.flatMap((d) => d.sessions).length
  const completedWeekSessions = currentWeekData.days
    .flatMap((d) => d.sessions)
    .filter((s) => completedIds.has(s.id)).length
  const weekProgressPercent = totalWeekSessions > 0
    ? Math.round((completedWeekSessions / totalWeekSessions) * 100)
    : 0

  return (
    <div className="space-y-6 pb-16 animate-pop">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 text-xs font-bold mb-1.5">
            <IconCalendar className="w-3.5 h-3.5" />
            Adaptive 6-Week Timetable
          </div>
          <h1 className="text-xl md:text-2xl font-black text-slate-100 tracking-tight">
            Personalized UTME Study Schedule
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Structured 6-week curriculum tailored to your assessment gaps and daily study pace.
          </p>
        </div>

        {/* Week completion pill */}
        <div className="flex items-center gap-2 p-2 px-3 rounded-2xl bg-slate-900 border border-slate-800 self-start sm:self-center">
          <div className="h-8 w-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs">
            {weekProgressPercent}%
          </div>
          <div className="text-left text-xs">
            <span className="font-bold text-slate-200 block">Week {selectedWeek} Progress</span>
            <span className="text-[10px] text-slate-400">
              {completedWeekSessions} of {totalWeekSessions} sessions completed
            </span>
          </div>
        </div>
      </div>

      {/* Plan source: local algorithm or server-side AI planner */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-3">
        <div className="inline-flex rounded-xl bg-slate-950 p-1 border border-slate-800 self-start">
          <button
            type="button"
            onClick={() => setPlanMode('local')}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition ${
              planMode === 'local'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Local plan
          </button>
          <button
            type="button"
            onClick={() => setPlanMode('ai')}
            disabled={aiPlanWeeks.length === 0}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition disabled:opacity-50 ${
              planMode === 'ai'
                ? 'bg-indigo-500 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            AI plan
          </button>
        </div>

        <div className="flex-1 min-w-0 text-[11px] text-slate-400">
          {usingAi ? (
            <>
              Built from your assessment and prerequisite data
              {cachedAiPlan?.generatedAt
                ? ` on ${new Date(cachedAiPlan.generatedAt).toLocaleDateString()}`
                : ''}
              {cachedAiPlan?.model && !/fallback/i.test(cachedAiPlan.model)
                ? ` · ${cachedAiPlan.model}`
                : ''}
              . Every seventh day is a full mock.
            </>
          ) : (
            <>
              A deterministic schedule built on this device. Generate an AI plan for a
              prerequisite-aware 42-day programme.
            </>
          )}
        </div>

        {authUser ? (
          <button
            type="button"
            onClick={buildAiPlan}
            disabled={aiBusy}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-[11px] font-bold bg-indigo-500 text-white hover:bg-indigo-400 disabled:opacity-60 transition shrink-0"
          >
            <IconBrain className="w-3.5 h-3.5" />
            {aiBusy ? 'Building 42-day plan…' : aiPlanWeeks.length ? 'Regenerate AI plan' : 'Generate AI plan'}
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenAccount}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-[11px] font-bold bg-indigo-500 text-white hover:bg-indigo-400 transition shrink-0"
          >
            <IconBrain className="w-3.5 h-3.5" />
            Sign in for AI plan
          </button>
        )}
      </div>

      {aiBusy && (
        <div className="flex items-center gap-2 text-[11px] text-slate-400 px-1">
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-700 border-t-indigo-400" />
          The planner is sequencing 42 days across your four subjects. This can take up to a minute.
        </div>
      )}

      {aiError && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-200">
          {aiError}
        </div>
      )}

      {usingAi && cachedAiPlan?.plan?.summary && (
        <p className="text-[11px] text-slate-400 px-1 leading-relaxed">
          {cachedAiPlan.plan.summary}
        </p>
      )}

      {/* Week Selector Tabs (Weeks 1 to 6) */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {planWeeks.map((w) => {
          const isSelected = selectedWeek === w.weekNumber
          const wSessions = w.days.flatMap((d) => d.sessions)
          const wDone = wSessions.filter((s) => completedIds.has(s.id)).length
          const wPct = wSessions.length > 0 ? Math.round((wDone / wSessions.length) * 100) : 0

          return (
            <button
              key={w.weekNumber}
              type="button"
              onClick={() => setSelectedWeek(w.weekNumber)}
              className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-500/15 ring-1 ring-indigo-500 shadow-md shadow-indigo-500/10'
                  : 'border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-100">Week {w.weekNumber}</span>
                <span className="text-[10px] font-bold text-indigo-400">{wPct}%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden mt-2 border border-slate-800">
                <div style={{ width: `${wPct}%` }} className="h-full bg-indigo-500 transition-all" />
              </div>
            </button>
          )
        })}
      </div>

      {/* Active Week Milestone Banner */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-200">
          {currentWeekData.title}
        </h2>
        <span className="text-[11px] text-slate-400">
          7 Days · Balanced across your 4 subjects
        </span>
      </div>

      {/* Daily Study Cards (Monday through Sunday) */}
      <div className="space-y-4">
        {currentWeekData.days.map((day) => {
          return (
            <div
              key={day.dayNumber}
              className="rounded-2xl border border-slate-800 bg-slate-900/50 overflow-hidden"
            >
              {/* Day Header */}
              <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800/80">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-200">
                    {day.dayName}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    Day {day.dayNumber} ({day.dateStr})
                  </span>
                </div>

                <span className="text-[11px] font-semibold text-slate-400">
                  {day.sessions.length} study session{day.sessions.length > 1 ? 's' : ''}
                </span>
              </div>

              {/* Sessions Grid */}
              <div className="p-3 sm:p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                {day.sessions.map((session) => {
                  const subj = SUBJECT_MAP[session.subjectId] || activeSubjects[0]
                  const isCompleted = completedIds.has(session.id)
                  const isRescheduled = rescheduledMap[session.id]

                  return (
                    <div
                      key={session.id}
                      className={`p-4 rounded-xl border transition flex flex-col justify-between ${
                        isCompleted
                          ? 'border-emerald-500/30 bg-emerald-500/5 opacity-80'
                          : isRescheduled
                          ? 'border-amber-500/30 bg-amber-500/5'
                          : 'border-slate-800 bg-slate-950/70 hover:border-slate-700 hover:bg-slate-950'
                      }`}
                    >
                      <div>
                        {/* Session Top Bar */}
                        <div className="flex items-center justify-between mb-2">
                          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${subj?.badge} border ${subj?.border}`}>
                            {subj?.name}
                          </span>

                          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                            <span className="flex items-center gap-1 text-[11px]">
                              <IconClock className="w-3.5 h-3.5 text-slate-500" />
                              {session.durationMinutes} mins
                            </span>
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300">
                              {session.sessionType === 'mock' ? 'Mock Test' : session.sessionType === 'revision' ? 'Revision' : 'New Concept'}
                            </span>
                          </div>
                        </div>

                        {/* Topic Title */}
                        <h4 className="text-xs sm:text-sm font-bold text-slate-100 mt-1">
                          {session.topicTitle}
                        </h4>

                        {/* Learning Objectives & Practice target */}
                        <div className="mt-2.5 space-y-1.5 text-[11px] text-slate-400 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/60">
                          <div className="flex items-start gap-1.5">
                            <IconTarget className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                            <span className="text-slate-300">
                              Target: Answer {session.targetQuestions} JAMB practice questions
                            </span>
                          </div>
                          {session.learningObjectives && session.learningObjectives.slice(0, 1).map((obj, i) => (
                            <div key={i} className="text-slate-400 flex items-start gap-1.5">
                              <span className="text-emerald-400">•</span>
                              <span className="line-clamp-2">{obj}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Session Action Footer */}
                      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                        {/* Complete Toggle */}
                        <button
                          type="button"
                          onClick={() => toggleSessionCompletion(session.id, session)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                            isCompleted
                              ? 'bg-emerald-500 text-slate-950 shadow-sm'
                              : 'bg-slate-800 text-slate-300 hover:bg-emerald-500/20 hover:text-emerald-300'
                          }`}
                        >
                          <IconCheck className="w-3.5 h-3.5 stroke-[3]" />
                          <span>{isCompleted ? 'Completed' : 'Mark Done'}</span>
                        </button>

                        <div className="flex items-center gap-1.5">
                          {/* Reschedule button */}
                          {!isCompleted && !isRescheduled && (
                            <button
                              type="button"
                              onClick={() => markRescheduled(session.id)}
                              className="text-[11px] text-slate-400 hover:text-amber-400 px-2 py-1 rounded hover:bg-slate-800 transition"
                            >
                              Reschedule
                            </button>
                          )}
                          {isRescheduled && (
                            <span className="text-[10px] text-amber-400 font-semibold px-2 py-0.5 rounded bg-amber-500/10">
                              Rescheduled
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
