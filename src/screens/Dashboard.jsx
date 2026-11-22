import React from 'react'
import { useStore } from '../state/useStore.jsx'
import { GET_SUBJECT_TOPICS } from '../data/fullSyllabus.js'
import {
  IconTarget,
  IconFlame,
  IconClock,
  IconBrain,
  IconBookOpen,
  IconCalendar,
  IconMonitor,
  IconAward,
  IconChevronRight,
  IconCheckCircle,
  IconAlertTriangle,
} from '../components/Icons.jsx'

export default function Dashboard({ onNavigate, onOpenSubjectSelector }) {
  const { settings, states, activeSubjects, activeTopics } = useStore()

  // Calculate days remaining to UTME
  const examDate = new Date(settings.examDate || '2027-03-15')
  const today = new Date()
  const diffTime = examDate - today
  const daysLeft = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)))

  // Aggregate stats across active topics
  const stats = {
    total: activeTopics.length,
    learnt: 0,
    needsWork: 0,
    yetToLearn: 0,
    untriaged: 0,
  }

  activeTopics.forEach((topic) => {
    const s = states[topic.id]?.status || 'untriaged'
    if (s === 'learnt') stats.learnt += 1
    else if (s === 'needs_work') stats.needsWork += 1
    else if (s === 'yet_to_learn') stats.yetToLearn += 1
    else stats.untriaged += 1
  })

  const assessedCount = stats.learnt + stats.needsWork + stats.yetToLearn
  const assessmentPercent = stats.total > 0 ? Math.round((assessedCount / stats.total) * 100) : 0
  
  // Overall readiness: Learnt counts 100%, Needs Work counts 50%
  const readinessPercent = stats.total > 0
    ? Math.round(((stats.learnt * 1.0 + stats.needsWork * 0.5) / stats.total) * 100)
    : 0

  return (
    <div className="space-y-6 pb-12 animate-pop">
      {/* Hero Welcome Card */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900/90 to-slate-950 p-6 md:p-8 shadow-2xl">
        <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute right-40 -bottom-10 h-48 w-48 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              JAMB 2027 Candidate Engine
            </div>
            
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight">
              Welcome back, {settings.name || 'Candidate'}!
            </h1>
            
            <p className="text-xs md:text-sm text-slate-400 max-w-xl">
              Preparing for <span className="text-slate-200 font-semibold">{settings.targetCourse}</span> at{' '}
              <span className="text-slate-200 font-semibold">{settings.targetInstitution}</span>.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-400">Selected UTME Subjects:</span>
              {activeSubjects.map((s) => (
                <span
                  key={s.id}
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-lg ${s.badge} border ${s.border}`}
                >
                  {s.name}
                </span>
              ))}
              <button
                type="button"
                onClick={onOpenSubjectSelector}
                className="text-xs font-semibold text-slate-400 hover:text-emerald-400 underline decoration-slate-600 ml-1 transition"
              >
                Change Subjects
              </button>
            </div>
          </div>

          {/* Quick Metrics Badge Group */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
            {/* Target Score */}
            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-center">
              <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-semibold">
                <IconTarget className="w-3.5 h-3.5 text-emerald-400" />
                Target Score
              </div>
              <div className="text-xl font-black text-emerald-400 mt-1">
                {settings.targetScore} <span className="text-xs font-medium text-slate-500">/ 400</span>
              </div>
            </div>

            {/* Days Left */}
            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-center">
              <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-semibold">
                <IconClock className="w-3.5 h-3.5 text-amber-400" />
                Runway
              </div>
              <div className="text-xl font-black text-amber-400 mt-1">
                {daysLeft} <span className="text-xs font-medium text-slate-500">days</span>
              </div>
            </div>

            {/* Daily Goal */}
            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-center col-span-2 sm:col-span-1">
              <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-semibold">
                <IconFlame className="w-3.5 h-3.5 text-rose-400" />
                Daily Target
              </div>
              <div className="text-xl font-black text-slate-200 mt-1">
                {settings.dailyStudyHours || 3} <span className="text-xs font-medium text-slate-500">hrs/day</span>
              </div>
            </div>
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="mt-6 pt-5 border-t border-slate-800/80">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-semibold text-slate-300">
              Overall Preparation Readiness: <span className="text-emerald-400 font-bold">{readinessPercent}%</span>
            </span>
            <span className="text-slate-400">
              {stats.learnt} of {stats.total} topics mastered
            </span>
          </div>

          <div className="h-3 w-full bg-slate-950 rounded-full overflow-hidden flex p-0.5 border border-slate-800">
            <div
              style={{ width: `${(stats.learnt / (stats.total || 1)) * 100}%` }}
              className="bg-emerald-500 rounded-l-full transition-all duration-500"
              title={`Learnt: ${stats.learnt}`}
            />
            <div
              style={{ width: `${(stats.needsWork / (stats.total || 1)) * 100}%` }}
              className="bg-amber-500 transition-all duration-500"
              title={`Needs Work: ${stats.needsWork}`}
            />
            <div
              style={{ width: `${(stats.yetToLearn / (stats.total || 1)) * 100}%` }}
              className="bg-rose-500 transition-all duration-500"
              title={`Yet to Learn: ${stats.yetToLearn}`}
            />
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 mt-2.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              <span>Learnt ({stats.learnt})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
              <span>Needs Work ({stats.needsWork})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
              <span>Yet to Learn ({stats.yetToLearn})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
              <span>Untriaged ({stats.untriaged})</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Selected Subjects Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-100">Your 4 UTME Subjects Breakdown</h2>
            <p className="text-xs text-slate-400">Track knowledge mastery and start syllabus assessments</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('syllabus')}
            className="flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition"
          >
            Open Full Syllabus
            <IconChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {activeSubjects.map((subj) => {
            const subjectTopics = GET_SUBJECT_TOPICS(subj.id)
            const sStats = {
              total: subjectTopics.length,
              learnt: 0,
              needsWork: 0,
              yetToLearn: 0,
              untriaged: 0,
            }

            subjectTopics.forEach((t) => {
              const status = states[t.id]?.status || 'untriaged'
              if (status === 'learnt') sStats.learnt += 1
              else if (status === 'needs_work') sStats.needsWork += 1
              else if (status === 'yet_to_learn') sStats.yetToLearn += 1
              else sStats.untriaged += 1
            })

            const sReadiness = sStats.total > 0
              ? Math.round(((sStats.learnt + sStats.needsWork * 0.5) / sStats.total) * 100)
              : 0

            return (
              <div
                key={subj.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 flex flex-col justify-between hover:border-slate-700 transition"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${subj.badge} border ${subj.border}`}>
                      {subj.short}
                    </span>
                    <span className="text-xs font-extrabold text-slate-200">
                      {sReadiness}% <span className="text-[10px] font-normal text-slate-500">ready</span>
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-100">{subj.name}</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {sStats.total} Official Syllabus Topics
                  </p>

                  {/* Subject mini progress bar */}
                  <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden flex mt-3 border border-slate-800/80">
                    <div
                      style={{ width: `${(sStats.learnt / (sStats.total || 1)) * 100}%` }}
                      className="bg-emerald-500 transition-all duration-300"
                    />
                    <div
                      style={{ width: `${(sStats.needsWork / (sStats.total || 1)) * 100}%` }}
                      className="bg-amber-500 transition-all duration-300"
                    />
                    <div
                      style={{ width: `${(sStats.yetToLearn / (sStats.total || 1)) * 100}%` }}
                      className="bg-rose-500 transition-all duration-300"
                    />
                  </div>

                  {/* Topic breakdown numbers */}
                  <div className="grid grid-cols-3 gap-1 mt-3 text-center text-[10px] py-1.5 rounded-xl bg-slate-950/60 border border-slate-800/50">
                    <div>
                      <span className="block font-bold text-emerald-400">{sStats.learnt}</span>
                      <span className="text-slate-500">Learnt</span>
                    </div>
                    <div>
                      <span className="block font-bold text-amber-400">{sStats.needsWork}</span>
                      <span className="text-slate-500">Review</span>
                    </div>
                    <div>
                      <span className="block font-bold text-rose-400">{sStats.yetToLearn}</span>
                      <span className="text-slate-500">Pending</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('syllabus')}
                  className="mt-4 w-full py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition flex items-center justify-center gap-1.5"
                >
                  Assess {subj.short}
                  <IconChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {/* Feature Fast-Track Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: AI Knowledge Diagnostic */}
        <div
          onClick={() => onNavigate('analysis')}
          className="group cursor-pointer rounded-2xl border border-slate-800 bg-slate-900/60 p-5 hover:border-emerald-500/40 hover:bg-slate-900 transition flex flex-col justify-between"
        >
          <div>
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <IconBrain className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-100">AI Knowledge Diagnostic</h3>
            <p className="text-xs text-slate-400 mt-1">
              Analyze your assessment to detect prerequisite blockers, foundational weaknesses, and priority topics.
            </p>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs font-bold text-emerald-400">
            <span>View Analysis</span>
            <IconChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Card 2: 6-Week Visual Timetable */}
        <div
          onClick={() => onNavigate('planner')}
          className="group cursor-pointer rounded-2xl border border-slate-800 bg-slate-900/60 p-5 hover:border-indigo-500/40 hover:bg-slate-900 transition flex flex-col justify-between"
        >
          <div>
            <div className="h-10 w-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <IconCalendar className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-100">6-Week Visual Timetable</h3>
            <p className="text-xs text-slate-400 mt-1">
              Personalized calendar distributing all 4 subjects across daily cards, learning objectives, and practice targets.
            </p>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs font-bold text-indigo-400">
            <span>Open Timetable</span>
            <IconChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Card 3: CBT Mock Examination */}
        <div
          onClick={() => onNavigate('cbt')}
          className="group cursor-pointer rounded-2xl border border-slate-800 bg-slate-900/60 p-5 hover:border-sky-500/40 hover:bg-slate-900 transition flex flex-col justify-between"
        >
          <div>
            <div className="h-10 w-10 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <IconMonitor className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-100">CBT Mock Examination</h3>
            <p className="text-xs text-slate-400 mt-1">
              Simulate the real JAMB UTME with full 4-subject navigation, countdown timer, question palette, and detailed scoring.
            </p>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs font-bold text-sky-400">
            <span>Start Simulation</span>
            <IconChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>
    </div>
  )
}
