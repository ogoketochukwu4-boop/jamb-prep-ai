import { useState, useMemo } from 'react'
import { useStore } from '../state/useStore.jsx'
import { analyzeStudentKnowledge } from '../lib/aiAnalysis.js'
import {
  IconBrain,
  IconCheckCircle,
  IconAlertTriangle,
  IconClock,
  IconChevronRight,
  IconFlame,
  IconTarget,
} from '../components/Icons.jsx'

export default function AIDiagnostic({ onNavigateToSyllabus, onOpenLesson }) {
  const { activeSubjects, states } = useStore()
  const [activeTab, setActiveTab] = useState('summary') // 'summary' | 'know' | 'need_work' | 'dont_know' | 'foundations'

  const analysis = useMemo(() => {
    return analyzeStudentKnowledge(activeSubjects, states)
  }, [activeSubjects, states])

  const totalAssessed =
    analysis.whatIKnow.length +
    analysis.whatINeedToWorkOn.length +
    analysis.whatIDontKnowYet.length

  return (
    <div className="space-y-6 pb-16 animate-pop">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold mb-1.5">
            <IconBrain className="w-3.5 h-3.5" />
            Adaptive Knowledge Diagnosis
          </div>
          <h1 className="text-xl md:text-2xl font-black text-slate-100 tracking-tight">
            AI Knowledge Diagnostic & Gap Analysis
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Algorithmic audit of your understanding across all 4 chosen subjects.
          </p>
        </div>

        <button
          type="button"
          onClick={onNavigateToSyllabus}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
        >
          Update Assessments →
        </button>
      </div>

      {/* Untriaged Alert if low assessed */}
      {totalAssessed < 10 && (
        <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 flex items-start gap-3">
          <IconAlertTriangle className="w-5 h-5 shrink-0 text-indigo-400 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-bold text-slate-100">
              Only {totalAssessed} of {analysis.totalTopics} topics assessed so far!
            </p>
            <p className="text-slate-400">
              For maximum diagnostic accuracy, complete the syllabus assessment checklist so the AI can map your full prerequisite graph.
            </p>
          </div>
        </div>
      )}

      {/* 3 Core Buckets KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Bucket A: What I Know */}
        <div
          onClick={() => setActiveTab('know')}
          className={`cursor-pointer p-4 rounded-2xl border transition ${
            activeTab === 'know'
              ? 'border-emerald-500 bg-emerald-500/15 ring-1 ring-emerald-500'
              : 'border-slate-800 bg-slate-900/60 hover:border-emerald-500/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Category A
            </span>
            <IconCheckCircle className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black text-slate-100">{analysis.whatIKnow.length}</span>
            <span className="text-xs text-slate-400 ml-1.5">topics</span>
          </div>
          <h3 className="text-sm font-bold text-slate-200 mt-1">What I Know</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Understood and ready for timed past-question validation.
          </p>
        </div>

        {/* Bucket B: What I Need to Work On */}
        <div
          onClick={() => setActiveTab('need_work')}
          className={`cursor-pointer p-4 rounded-2xl border transition ${
            activeTab === 'need_work'
              ? 'border-amber-500 bg-amber-500/15 ring-1 ring-amber-500'
              : 'border-slate-800 bg-slate-900/60 hover:border-amber-500/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Category B
            </span>
            <IconAlertTriangle className="w-5 h-5 text-amber-400" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black text-slate-100">{analysis.whatINeedToWorkOn.length}</span>
            <span className="text-xs text-slate-400 ml-1.5">topics</span>
          </div>
          <h3 className="text-sm font-bold text-slate-200 mt-1">What I Need to Work On</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Shaky grasp. High-yield revision needed to eliminate marks loss.
          </p>
        </div>

        {/* Bucket C: What I Don't Know Yet */}
        <div
          onClick={() => setActiveTab('dont_know')}
          className={`cursor-pointer p-4 rounded-2xl border transition ${
            activeTab === 'dont_know'
              ? 'border-rose-500 bg-rose-500/15 ring-1 ring-rose-500'
              : 'border-slate-800 bg-slate-900/60 hover:border-rose-500/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-400">
              Category C
            </span>
            <IconClock className="w-5 h-5 text-rose-400" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black text-slate-100">{analysis.whatIDontKnowYet.length}</span>
            <span className="text-xs text-slate-400 ml-1.5">topics</span>
          </div>
          <h3 className="text-sm font-bold text-slate-200 mt-1">What I Don't Know Yet</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Unlearnt curriculum items requiring structured concept teaching.
          </p>
        </div>
      </div>

      {/* Tabs Switcher for detailed view */}
      <div className="flex gap-2 overflow-x-auto pb-1 border-b border-slate-800 text-xs font-bold">
        <button
          type="button"
          onClick={() => setActiveTab('summary')}
          className={`px-3 py-2 rounded-lg transition ${
            activeTab === 'summary' ? 'bg-slate-800 text-slate-100' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Diagnostic Summary & Priorities
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('know')}
          className={`px-3 py-2 rounded-lg transition ${
            activeTab === 'know' ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400 hover:text-emerald-400'
          }`}
        >
          Learnt ({analysis.whatIKnow.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('need_work')}
          className={`px-3 py-2 rounded-lg transition ${
            activeTab === 'need_work' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400 hover:text-amber-400'
          }`}
        >
          Needs Work ({analysis.whatINeedToWorkOn.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('dont_know')}
          className={`px-3 py-2 rounded-lg transition ${
            activeTab === 'dont_know' ? 'bg-rose-500/20 text-rose-300' : 'text-slate-400 hover:text-rose-400'
          }`}
        >
          Yet to Learn ({analysis.whatIDontKnowYet.length})
        </button>
      </div>

      {/* View 1: Summary, Foundations, Clusters, & Priority Queue */}
      {activeTab === 'summary' && (
        <div className="space-y-6">
          {/* Section: Recommended What to Study First */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                <IconFlame className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100">Recommended: What to Study First</h3>
                <p className="text-xs text-slate-400">Prioritized by prerequisite necessity and potential marks return</p>
              </div>
            </div>

            <div className="space-y-2">
              {analysis.studyPriorityQueue.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl border border-slate-800 bg-slate-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-700 transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-black text-slate-500 w-5">#{idx + 1}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-200">{item.title}</span>
                        <span className="text-[10px] font-mono font-bold text-slate-400">({item.id})</span>
                      </div>
                      <span className="text-[11px] text-slate-400 line-clamp-1">{item.scope}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        item.priorityLevel.includes('Urgent')
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          : item.priorityLevel.includes('Revision')
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      }`}
                    >
                      {item.priorityLevel}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Prerequisite Foundational Blockers */}
          {analysis.criticalFoundations.length > 0 && (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-5 space-y-3">
              <div className="flex items-center gap-2">
                <IconAlertTriangle className="w-5 h-5 text-rose-400" />
                <h3 className="text-sm font-bold text-rose-200">
                  Critical Foundational Weaknesses Detected ({analysis.criticalFoundations.length})
                </h3>
              </div>
              <p className="text-xs text-slate-400">
                These topics are prerequisite foundations. Leaving them unmastered will prevent you from solving problems in advanced topics.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                {analysis.criticalFoundations.map((cf, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl border border-rose-500/20 bg-slate-950 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-rose-300 font-mono">
                        {cf.blockerTopic.id}: {cf.blockerTopic.title}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 font-semibold">
                        Foundational Blocker
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug">{cf.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section: Subject Weakness Ranking */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-100">Subject Readiness Diagnostic</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {analysis.weakSubjects.map((sm) => (
                <div key={sm.subject.id} className="p-3.5 rounded-xl border border-slate-800 bg-slate-950 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200">{sm.subject.name}</span>
                    <span className="text-xs font-black text-emerald-400">{sm.readinessPercent}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden flex">
                    <div
                      style={{ width: `${(sm.learnt / (sm.total || 1)) * 100}%` }}
                      className="bg-emerald-500"
                    />
                    <div
                      style={{ width: `${(sm.needsWork / (sm.total || 1)) * 100}%` }}
                      className="bg-amber-500"
                    />
                    <div
                      style={{ width: `${(sm.yetToLearn / (sm.total || 1)) * 100}%` }}
                      className="bg-rose-500"
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 pt-1">
                    <span>{sm.learnt} learnt</span>
                    <span>{sm.needsWork} need work</span>
                    <span>{sm.yetToLearn} yet to learn</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Knowledge Gap Clusters */}
          {analysis.clusters.length > 0 && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-100">Related Knowledge Gap Clusters</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {analysis.clusters.map((c) => (
                  <div key={c.id} className="p-4 rounded-xl border border-slate-800 bg-slate-950 space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-200">{c.name}</h4>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                        {c.severity} Gap
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug">{c.advice}</p>
                    <span className="text-[10px] text-slate-500 block pt-1">
                      {c.topics.length} related topics require coordinated study.
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* View 2: What I Know Detailed List */}
      {activeTab === 'know' && (
        <div className="space-y-2">
          {analysis.whatIKnow.map((t) => (
            <div
              key={t.id}
              className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/50 flex items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold font-mono text-emerald-400">{t.id}</span>
                  <span className="text-xs font-bold text-slate-200">{t.title}</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">{t.scope}</p>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0">
                Marked Learnt
              </span>
            </div>
          ))}
          {analysis.whatIKnow.length === 0 && (
            <p className="text-center py-10 text-xs text-slate-500">
              No topics marked as learnt yet. Go to Syllabus to assess your topics.
            </p>
          )}
        </div>
      )}

      {/* View 3: What I Need to Work On Detailed List */}
      {activeTab === 'need_work' && (
        <div className="space-y-2">
          {analysis.whatINeedToWorkOn.map((t) => (
            <div
              key={t.id}
              className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/50 flex items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold font-mono text-amber-400">{t.id}</span>
                  <span className="text-xs font-bold text-slate-200">{t.title}</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">{t.scope}</p>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
                Needs Work
              </span>
            </div>
          ))}
          {analysis.whatINeedToWorkOn.length === 0 && (
            <p className="text-center py-10 text-xs text-slate-500">
              No topics in this category.
            </p>
          )}
        </div>
      )}

      {/* View 4: What I Don't Know Yet Detailed List */}
      {activeTab === 'dont_know' && (
        <div className="space-y-2">
          {analysis.whatIDontKnowYet.map((t) => (
            <div
              key={t.id}
              className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/50 flex items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold font-mono text-rose-400">{t.id}</span>
                  <span className="text-xs font-bold text-slate-200">{t.title}</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">{t.scope}</p>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 shrink-0">
                Yet to Learn
              </span>
            </div>
          ))}
          {analysis.whatIDontKnowYet.length === 0 && (
            <p className="text-center py-10 text-xs text-slate-500">
              No topics in this category.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
