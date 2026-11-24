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
  IconChevronRight,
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
    <div className="screen">
      {/* Hero Welcome Card */}
      <section className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
          <div className="min-w-0 space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#a7c4b4]/20 bg-[#a7c4b4]/10 px-3 py-1 text-xs font-semibold text-[#b6d1c2]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#a7c4b4]" />
              JAMB 2027 Candidate
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-slate-100 sm:text-3xl">
              Welcome back, {settings.name || 'Candidate'}
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-slate-400">
              Preparing for <span className="font-medium text-slate-200">{settings.targetCourse}</span>{' '}
              at{' '}
              <span className="font-medium text-slate-200">{settings.targetInstitution}</span>.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs text-slate-500">Your subjects</span>
              {activeSubjects.map((s) => (
                <span
                  key={s.id}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${s.badge} ${s.border}`}
                >
                  {s.name}
                </span>
              ))}
              <button
                type="button"
                onClick={onOpenSubjectSelector}
                className="ml-1 text-xs font-medium text-slate-400 underline decoration-slate-600 underline-offset-2 transition hover:text-[#b6d1c2]"
              >
                Change
              </button>
            </div>
          </div>

          {/* Quick Metrics Badge Group */}
          <div className="grid shrink-0 grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="flex flex-col justify-center rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <IconTarget className="h-3.5 w-3.5" />
                Target Score
              </div>
              <div className="mt-1 text-xl font-semibold text-slate-100">
                {settings.targetScore}{' '}
                <span className="text-xs font-normal text-slate-500">/ 400</span>
              </div>
            </div>

            <div className="flex flex-col justify-center rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <IconClock className="h-3.5 w-3.5" />
                Runway
              </div>
              <div className="mt-1 text-xl font-semibold text-slate-100">
                {daysLeft} <span className="text-xs font-normal text-slate-500">days</span>
              </div>
            </div>

            <div className="col-span-2 flex flex-col justify-center rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4 sm:col-span-1">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <IconFlame className="h-3.5 w-3.5" />
                Daily Target
              </div>
              <div className="mt-1 text-xl font-semibold text-slate-100">
                {settings.dailyStudyHours || 3}{' '}
                <span className="text-xs font-normal text-slate-500">hrs/day</span>
              </div>
            </div>
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="mt-6 border-t border-white/[0.06] pt-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1 text-xs">
            <span className="font-medium text-slate-300">
              Preparation readiness{' '}
              <span className="font-semibold text-[#b6d1c2]">{readinessPercent}%</span>
            </span>
            <span className="text-slate-500">
              {stats.learnt} of {stats.total} topics mastered · {assessmentPercent}% assessed
            </span>
          </div>

          <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
            <div
              style={{ width: `${(stats.learnt / (stats.total || 1)) * 100}%` }}
              className="bg-emerald-400/70 transition-all duration-500"
              title={`Learnt: ${stats.learnt}`}
            />
            <div
              style={{ width: `${(stats.needsWork / (stats.total || 1)) * 100}%` }}
              className="bg-amber-400/70 transition-all duration-500"
              title={`Needs Work: ${stats.needsWork}`}
            />
            <div
              style={{ width: `${(stats.yetToLearn / (stats.total || 1)) * 100}%` }}
              className="bg-rose-400/70 transition-all duration-500"
              title={`Yet to Learn: ${stats.yetToLearn}`}
            />
          </div>

          {/* Legend */}
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400/70" />
              <span>Learnt ({stats.learnt})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-400/70" />
              <span>Needs Work ({stats.needsWork})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-400/70" />
              <span>Yet to Learn ({stats.yetToLearn})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-slate-600" />
              <span>Untriaged ({stats.untriaged})</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Selected Subjects Cards */}
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-slate-100 sm:text-lg">
              Your 4 UTME Subjects
            </h2>
            <p className="mt-0.5 text-sm text-slate-400">
              Track mastery and start a syllabus assessment.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('syllabus')}
            className="flex items-center gap-1 text-sm font-medium text-[#b6d1c2] transition hover:text-[#cfe3d8]"
          >
            Open full syllabus
            <IconChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
                className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 transition hover:border-white/[0.14] sm:p-5"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${subj.badge} ${subj.border}`}>
                      {subj.short}
                    </span>
                    <span className="text-xs font-semibold text-slate-300">
                      {sReadiness}%{' '}
                      <span className="text-xs font-normal text-slate-500">ready</span>
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-slate-100">{subj.name}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {sStats.total} syllabus topics
                  </p>

                  {/* Subject mini progress bar */}
                  <div className="mt-3 flex h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      style={{ width: `${(sStats.learnt / (sStats.total || 1)) * 100}%` }}
                      className="bg-emerald-400/70 transition-all duration-300"
                    />
                    <div
                      style={{ width: `${(sStats.needsWork / (sStats.total || 1)) * 100}%` }}
                      className="bg-amber-400/70 transition-all duration-300"
                    />
                    <div
                      style={{ width: `${(sStats.yetToLearn / (sStats.total || 1)) * 100}%` }}
                      className="bg-rose-400/70 transition-all duration-300"
                    />
                  </div>

                  {/* Topic breakdown numbers */}
                  <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl border border-white/[0.05] bg-white/[0.02] py-2 text-center text-xs">
                    <div>
                      <span className="block font-semibold text-emerald-300/90">{sStats.learnt}</span>
                      <span className="text-slate-500">Learnt</span>
                    </div>
                    <div>
                      <span className="block font-semibold text-amber-300/90">{sStats.needsWork}</span>
                      <span className="text-slate-500">Review</span>
                    </div>
                    <div>
                      <span className="block font-semibold text-rose-300/90">{sStats.yetToLearn}</span>
                      <span className="text-slate-500">Pending</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('syllabus')}
                  className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] py-2 text-xs font-medium text-slate-200 transition hover:border-white/20 hover:bg-white/[0.07]"
                >
                  Assess {subj.short}
                  <IconChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )
          })}
        </div>
      </section>

      {/* Feature Fast-Track Cards */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Card 1: AI Knowledge Diagnostic */}
        <button
          type="button"
          onClick={() => onNavigate('analysis')}
          className="group flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 text-left transition hover:border-white/[0.14] hover:bg-white/[0.04]"
        >
          <div>
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-slate-300">
              <IconBrain className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-semibold text-slate-100">AI Knowledge Diagnostic</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
              Detect prerequisite blockers, foundational weaknesses, and priority topics.
            </p>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs font-medium text-[#b6d1c2]">
            <span>View analysis</span>
            <IconChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </div>
        </button>

        {/* Card 2: 6-Week Visual Timetable */}
        <button
          type="button"
          onClick={() => onNavigate('planner')}
          className="group flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 text-left transition hover:border-white/[0.14] hover:bg-white/[0.04]"
        >
          <div>
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-slate-300">
              <IconCalendar className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-semibold text-slate-100">6-Week Study Timetable</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
              A calm, day-by-day plan distributing all four subjects with clear objectives.
            </p>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs font-medium text-[#b6d1c2]">
            <span>Open timetable</span>
            <IconChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </div>
        </button>

        {/* Card 3: CBT Mock Examination */}
        <button
          type="button"
          onClick={() => onNavigate('cbt')}
          className="group flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 text-left transition hover:border-white/[0.14] hover:bg-white/[0.04]"
        >
          <div>
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-slate-300">
              <IconMonitor className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-semibold text-slate-100">CBT Mock Examination</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
              Practise with a real UTME interface: timer, question palette, and detailed scoring.
            </p>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs font-medium text-[#b6d1c2]">
            <span>Start simulation</span>
            <IconChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </div>
        </button>
      </section>
    </div>
  )
}
