import { useMemo } from 'react'
import { useStore } from '../state/useStore.jsx'
import { GET_SUBJECT_TOPICS } from '../data/fullSyllabus.js'
import {
  IconAward,
  IconClock,
  IconCheckCircle,
  IconAlertTriangle,
  IconFlame,
  IconTarget,
  IconMonitor,
} from '../components/Icons.jsx'

export default function AnalyticsDashboard({ onNavigateToSyllabus, onNavigateToCBT }) {
  const { activeSubjects, activeTopics, states, mocks, sessions } = useStore()

  // Overall metrics
  const stats = useMemo(() => {
    let learnt = 0
    let needsWork = 0
    let yetToLearn = 0
    let untriaged = 0

    activeTopics.forEach((t) => {
      const st = states[t.id]?.status || 'untriaged'
      if (st === 'learnt') learnt += 1
      else if (st === 'needs_work') needsWork += 1
      else if (st === 'yet_to_learn') yetToLearn += 1
      else untriaged += 1
    })

    const total = activeTopics.length
    const readiness = total > 0 ? Math.round(((learnt * 1.0 + needsWork * 0.5) / total) * 100) : 0

    return { total, learnt, needsWork, yetToLearn, untriaged, readiness }
  }, [activeTopics, states])

  // Subject performance
  const subjectStats = useMemo(() => {
    return activeSubjects.map((s) => {
      const sTopics = GET_SUBJECT_TOPICS(s.id)
      let sLearnt = 0
      let sNeedsWork = 0
      let sYetToLearn = 0

      sTopics.forEach((t) => {
        const st = states[t.id]?.status || 'untriaged'
        if (st === 'learnt') sLearnt += 1
        else if (st === 'needs_work') sNeedsWork += 1
        else if (st === 'yet_to_learn') sYetToLearn += 1
      })

      const sTotal = sTopics.length
      const sReadiness = sTotal > 0 ? Math.round(((sLearnt + sNeedsWork * 0.5) / sTotal) * 100) : 0

      return {
        subject: s,
        total: sTotal,
        learnt: sLearnt,
        needsWork: sNeedsWork,
        yetToLearn: sYetToLearn,
        readiness: sReadiness,
      }
    })
  }, [activeSubjects, states])

  // Completed study sessions
  const completedSessionsCount = useMemo(() => {
    return sessions.filter((s) => s.status === 'completed').length
  }, [sessions])

  return (
    <div className="space-y-6 pb-16 animate-pop">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold mb-1.5">
          <IconAward className="w-3.5 h-3.5" />
          Performance & Mastery Analytics
        </div>
        <h1 className="text-xl md:text-2xl font-black text-slate-100 tracking-tight">
          Readiness & Test History Dashboard
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Data-driven metrics tracking syllabus mastery, timetable adherence, and mock scores.
        </p>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Overall Readiness */}
        <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400">
            <span>Overall Readiness</span>
            <IconTarget className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400">
            {stats.readiness}%
          </div>
          <span className="text-[10px] text-slate-500 block">Weighted mastery across 4 subjects</span>
        </div>

        {/* Mastered Topics */}
        <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400">
            <span>Topics Mastered</span>
            <IconCheckCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-slate-100">
            {stats.learnt} <span className="text-xs font-normal text-slate-500">/ {stats.total}</span>
          </div>
          <span className="text-[10px] text-slate-500 block">Marked as fully understood</span>
        </div>

        {/* Sessions Completed */}
        <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400">
            <span>Study Sessions</span>
            <IconClock className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-slate-100">
            {completedSessionsCount}
          </div>
          <span className="text-[10px] text-slate-500 block">Completed study schedule blocks</span>
        </div>

        {/* Mocks Taken */}
        <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400">
            <span>Mocks Taken</span>
            <IconMonitor className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-black text-slate-100">
            {mocks.length}
          </div>
          <span className="text-[10px] text-slate-500 block">Simulations recorded</span>
        </div>
      </div>

      {/* Subject-Specific Visual Performance Bars */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-100">Subject-by-Subject Readiness Comparison</h3>

        <div className="space-y-4">
          {subjectStats.map((ss) => (
            <div key={ss.subject.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-200">{ss.subject.name}</span>
                <span className="font-extrabold text-emerald-400">{ss.readiness}%</span>
              </div>

              {/* Stacked Bar */}
              <div className="h-3 w-full bg-slate-950 rounded-full overflow-hidden flex border border-slate-800">
                <div
                  style={{ width: `${(ss.learnt / (ss.total || 1)) * 100}%` }}
                  className="bg-emerald-500 transition-all"
                  title={`Learnt: ${ss.learnt}`}
                />
                <div
                  style={{ width: `${(ss.needsWork / (ss.total || 1)) * 100}%` }}
                  className="bg-amber-500 transition-all"
                  title={`Needs Work: ${ss.needsWork}`}
                />
                <div
                  style={{ width: `${(ss.yetToLearn / (ss.total || 1)) * 100}%` }}
                  className="bg-rose-500 transition-all"
                  title={`Yet to Learn: ${ss.yetToLearn}`}
                />
              </div>

              <div className="flex justify-between text-[10px] text-slate-500">
                <span>{ss.learnt} learnt</span>
                <span>{ss.needsWork} need work</span>
                <span>{ss.yetToLearn} yet to learn</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CBT Mock Examination History */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-100">CBT Simulation History</h3>
          <button
            type="button"
            onClick={onNavigateToCBT}
            className="text-xs font-bold text-emerald-400 hover:text-emerald-300"
          >
            Launch New CBT Mock →
          </button>
        </div>

        {mocks.length > 0 ? (
          <div className="space-y-2">
            {mocks.map((m, idx) => (
              <div
                key={m.id || idx}
                className="p-3.5 rounded-xl border border-slate-800 bg-slate-950 flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-200">
                      {m.examMode === 'full' ? 'Full 4-Subject UTME Mock' : 'Single Subject Drill'}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {new Date(m.submittedAt || Date.now()).toLocaleDateString()}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {m.totalCorrect} correct · {m.totalIncorrect} incorrect · {Math.round((m.timeSpentSeconds || 0) / 60)} mins
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-lg font-black text-emerald-400">
                    {m.totalScore}{' '}
                    <span className="text-xs font-normal text-slate-500">/ {m.maxScore}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 rounded-xl border border-dashed border-slate-800 space-y-2">
            <p className="text-xs text-slate-400 font-medium">No CBT mock tests taken yet.</p>
            <button
              type="button"
              onClick={onNavigateToCBT}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition"
            >
              Take Your First CBT Mock
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
