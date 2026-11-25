import { useState, useMemo } from 'react'
import { useStore } from '../state/useStore.jsx'
import { analyzeStudentKnowledge } from '../lib/aiAnalysis.js'
import { runDiagnosis } from '../lib/aiClient.js'
import { syncStudyContext } from '../lib/cloud.js'
import { FULL_TOPIC_MAP } from '../data/fullSyllabus.js'
import {
  IconBrain,
  IconCheckCircle,
  IconAlertTriangle,
  IconClock,
  IconChevronRight,
  IconFlame,
  IconTarget,
} from '../components/Icons.jsx'

const SEVERITY_STYLE = {
  critical: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  moderate: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  low: 'bg-sky-500/20 text-slate-300 border-[#a7c4b4]/25',
}

export default function AIDiagnostic({
  onNavigateToSyllabus,
  onOpenLesson,
  onOpenAccount,
}) {
  const { activeSubjects, states, settings, authUser } = useStore()
  const [activeTab, setActiveTab] = useState('summary') // 'summary' | 'know' | 'need_work' | 'dont_know' | 'foundations'
  const [ai, setAi] = useState(null)
  const [aiBusy, setAiBusy] = useState(false)
  const [aiError, setAiError] = useState(null)

  const analysis = useMemo(() => {
    return analyzeStudentKnowledge(activeSubjects, states)
  }, [activeSubjects, states])

  const runAiDiagnosis = async () => {
    if (!authUser) {
      setAiError('Sign in to run the AI diagnosis.')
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
      const result = await runDiagnosis()
      setAi({
        ...result.analysis,
        provider: result.provider,
        model: result.model,
        generatedAt: result.generatedAt,
      })
    } catch (error) {
      setAiError(error.message || 'AI diagnosis failed.')
    } finally {
      setAiBusy(false)
    }
  }

  const topicName = (topicId) => FULL_TOPIC_MAP[topicId]?.title || topicId

  const totalAssessed = analysis.assessedCount

  return (
    <div className="screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="eyebrow mb-2 border-[#a7c4b4]/20 bg-[#a7c4b4]/10 text-[#b6d1c2]">
            <IconBrain className="w-3.5 h-3.5" />
            Progress · Diagnosis
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-100 sm:text-2xl">
            Find the gap behind the gap
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-400">
            Prerequisite-aware analysis of your assessments and practice evidence.
          </p>
        </div>

        <button
          type="button"
          onClick={onNavigateToSyllabus}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-white/[0.06] hover:bg-white/[0.1] text-slate-200 transition"
        >
          Update Assessments →
        </button>
      </div>

      <section className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.022] p-4">
          <p className="text-xs text-slate-500">Evidence coverage</p>
          <p className="mt-1 text-xl font-semibold text-slate-100">
            {analysis.assessedCount}/{analysis.totalTopics}
          </p>
          <p className="text-xs text-slate-500">topics with real answers</p>
        </div>
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.022] p-4">
          <p className="text-xs text-slate-500">Diagnosis confidence</p>
          <p className="mt-1 text-base font-semibold text-slate-100">
            {analysis.confidence.label}
          </p>
          <p className="text-xs text-slate-500">
            {analysis.confidence.key === 'insufficient'
              ? 'complete a drill first'
              : 'practice more to sharpen it'}
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.022] p-4">
          <p className="text-xs text-slate-500">Prerequisite blockers</p>
          <p className="mt-1 text-xl font-semibold text-slate-100">
            {analysis.criticalFoundations.length}
          </p>
          <p className="text-xs text-slate-500">foundations without mastery evidence</p>
        </div>
      </section>

      {/* Live diagnosis through the authenticated Supabase Edge Function */}
      <div className="space-y-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5">
            <div className="shrink-0 rounded-xl border border-[#a7c4b4]/20 bg-[#a7c4b4]/10 p-2 text-[#b6d1c2]">
              <IconBrain className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-slate-100">Server-side diagnosis</h2>
                <span className="rounded border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 text-xs font-medium text-slate-400">
                  {analysis.confidence.label}
                </span>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-slate-400">
                {analysis.assessedCount} of {analysis.totalTopics} topics have practice evidence.
                Recommendations are only as strong as that evidence.
              </p>
            </div>
          </div>

          {authUser ? (
            <button
              type="button"
              onClick={runAiDiagnosis}
              disabled={aiBusy}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#a7c4b4] text-[#0f1a16] hover:bg-[#b6d1c2] disabled:opacity-60 transition shrink-0"
            >
              {aiBusy ? 'Analysing your gaps…' : ai ? 'Re-run AI diagnosis' : 'Run AI diagnosis'}
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAccount}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#a7c4b4] text-[#0f1a16] hover:bg-[#b6d1c2] transition shrink-0"
            >
              Sign in to run AI
            </button>
          )}
        </div>

        {aiBusy && (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/[0.1] border-t-[#a7c4b4]" />
            The examiner is reading your prerequisite graph. This usually takes 10–30 seconds.
          </div>
        )}

        {aiError && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
            {aiError}
          </div>
        )}

        {!authUser && !aiError && (
          <p className="text-xs text-slate-400">
            AI calls are authenticated and run on the server, so answer keys and provider
            keys never reach the browser. Sign in with the account button in the header.
          </p>
        )}

        {ai && (
          <div className="space-y-4">
            <p className="text-xs text-slate-300 leading-relaxed bg-[#0e1319]/70 p-3.5 rounded-xl border border-white/[0.07]">
              {ai.summary}
            </p>

            {ai.weakSubjects?.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Subject readiness verdict
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {ai.weakSubjects.map((item) => {
                    const subject = activeSubjects.find((s) => s.id === item.subjectId)
                    return (
                      <div
                        key={item.subjectId}
                        className="p-3 rounded-xl border border-white/[0.07] bg-[#0e1319]/70 space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-200">
                            {subject?.name || item.subjectId}
                          </span>
                          <span className="text-xs font-semibold text-amber-300/90">
                            {Math.round(item.readiness)}%
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 leading-snug">{item.reason}</p>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {ai.prerequisiteBlockers?.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-300 mb-2">
                  Prerequisite blockers found by the AI
                </h3>
                <div className="space-y-2">
                  {ai.prerequisiteBlockers.slice(0, 6).map((blocker) => (
                    <button
                      key={blocker.topicId}
                      type="button"
                      onClick={() => onOpenLesson(blocker.topicId)}
                      className="w-full text-left p-3 rounded-xl border border-rose-500/25 bg-[#0e1319]/70 hover:border-rose-500/50 transition"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-rose-300">
                          {topicName(blocker.topicId)}
                        </span>
                        <span className="text-xs text-slate-500">
                          blocks {blocker.blockedTopicIds?.length || 0} topic
                          {(blocker.blockedTopicIds?.length || 0) === 1 ? '' : 's'}
                        </span>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-slate-400">{blocker.reason}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {ai.knowledgeGapClusters?.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Knowledge gap clusters
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {ai.knowledgeGapClusters.map((cluster) => (
                    <div
                      key={cluster.id}
                      className="p-3 rounded-xl border border-white/[0.07] bg-[#0e1319]/70 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-200">{cluster.name}</span>
                        <span
                          className={`text-xs font-bold uppercase px-1.5 py-0.5 rounded border ${
                            SEVERITY_STYLE[cluster.severity] || SEVERITY_STYLE.low
                          }`}
                        >
                          {cluster.severity}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 leading-snug">{cluster.advice}</p>
                      <span className="text-xs text-slate-500">
                        {cluster.topicIds?.length || 0} topics
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {ai.studyRecommendations?.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  What the AI says to study next
                </h3>
                <div className="space-y-1.5">
                  {ai.studyRecommendations.slice(0, 8).map((item, index) => (
                    <button
                      key={`${item.topicId}-${index}`}
                      type="button"
                      onClick={() => onOpenLesson(item.topicId)}
                      className="w-full text-left p-2.5 rounded-xl border border-white/[0.07] bg-[#0e1319]/70 hover:border-[#a7c4b4]/25 transition flex items-start gap-2"
                    >
                      <span
                        className={`mt-0.5 text-xs font-bold uppercase px-1.5 py-0.5 rounded shrink-0 ${
                          item.priority === 'urgent'
                            ? 'bg-rose-500/20 text-rose-300'
                            : item.priority === 'high'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-white/[0.06] text-slate-300'
                        }`}
                      >
                        {item.priority}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-bold text-slate-200">
                          {topicName(item.topicId)}
                        </span>
                        <span className="block text-xs text-slate-400">{item.action}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <p className="text-xs text-slate-500 pt-1 border-t border-white/[0.07]">
              Generated {ai.generatedAt ? new Date(ai.generatedAt).toLocaleString() : 'just now'}
              {ai.provider === 'deterministic'
                ? ' · rule-based diagnosis (AI unavailable)'
                : ai.model
                ? ` · ${ai.model}`
                : ''}
            </p>
          </div>
        )}
      </div>

      {/* Untriaged Alert if low assessed */}
      {totalAssessed < 10 && (
        <div className="p-4 rounded-2xl border border-white/[0.07] bg-white/[0.03] text-slate-300 flex items-start gap-3">
          <IconAlertTriangle className="w-5 h-5 shrink-0 text-slate-300 mt-0.5" />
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
              ? 'border-[#a7c4b4]/45 bg-[#a7c4b4]/10 ring-1 ring-[#a7c4b4]/25'
              : 'border-white/[0.07] bg-white/[0.025] hover:border-[#a7c4b4]/25'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-300/90">
              Category A
            </span>
            <IconCheckCircle className="w-5 h-5 text-emerald-300/90" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-semibold text-slate-100">{analysis.whatIKnow.length}</span>
            <span className="text-xs text-slate-400 ml-1.5">topics</span>
          </div>
          <h3 className="text-sm font-bold text-slate-200 mt-1">What I Know</h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-400">
            Understood and ready for timed past-question validation.
          </p>
        </div>

        {/* Bucket B: What I Need to Work On */}
        <div
          onClick={() => setActiveTab('need_work')}
          className={`cursor-pointer p-4 rounded-2xl border transition ${
            activeTab === 'need_work'
              ? 'border-amber-400/40 bg-amber-400/10 ring-1 ring-amber-400/20'
              : 'border-white/[0.07] bg-white/[0.025] hover:border-amber-400/30'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300/90">
              Category B
            </span>
            <IconAlertTriangle className="w-5 h-5 text-amber-300/90" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-semibold text-slate-100">{analysis.whatINeedToWorkOn.length}</span>
            <span className="text-xs text-slate-400 ml-1.5">topics</span>
          </div>
          <h3 className="text-sm font-bold text-slate-200 mt-1">What I Need to Work On</h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-400">
            Shaky grasp. High-yield revision needed to eliminate marks loss.
          </p>
        </div>

        {/* Bucket C: What I Don't Know Yet */}
        <div
          onClick={() => setActiveTab('dont_know')}
          className={`cursor-pointer p-4 rounded-2xl border transition ${
            activeTab === 'dont_know'
              ? 'border-rose-400/40 bg-rose-400/10 ring-1 ring-rose-400/20'
              : 'border-white/[0.07] bg-white/[0.025] hover:border-rose-400/30'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-300/90">
              Category C
            </span>
            <IconClock className="w-5 h-5 text-rose-300/90" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-semibold text-slate-100">{analysis.whatIDontKnowYet.length}</span>
            <span className="text-xs text-slate-400 ml-1.5">topics</span>
          </div>
          <h3 className="text-sm font-bold text-slate-200 mt-1">What I Don't Know Yet</h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-400">
            Unlearnt curriculum items requiring structured concept teaching.
          </p>
        </div>
      </div>

      {/* Tabs Switcher for detailed view */}
      <div className="flex gap-2 overflow-x-auto pb-1 border-b border-white/[0.07] text-xs font-bold">
        <button
          type="button"
          onClick={() => setActiveTab('summary')}
          className={`px-3 py-2 rounded-lg transition ${
            activeTab === 'summary' ? 'bg-white/[0.06] text-slate-100' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Diagnostic Summary & Priorities
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('know')}
          className={`px-3 py-2 rounded-lg transition ${
            activeTab === 'know' ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400 hover:text-emerald-200'
          }`}
        >
          Learnt ({analysis.whatIKnow.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('need_work')}
          className={`px-3 py-2 rounded-lg transition ${
            activeTab === 'need_work' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400 hover:text-amber-300/90'
          }`}
        >
          Needs Work ({analysis.whatINeedToWorkOn.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('dont_know')}
          className={`px-3 py-2 rounded-lg transition ${
            activeTab === 'dont_know' ? 'bg-rose-500/20 text-rose-300' : 'text-slate-400 hover:text-rose-300/90'
          }`}
        >
          Yet to Learn ({analysis.whatIDontKnowYet.length})
        </button>
      </div>

      {/* View 1: Summary, Foundations, Clusters, & Priority Queue */}
      {activeTab === 'summary' && (
        <div className="space-y-6">
          {/* Section: Recommended What to Study First */}
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-300/90">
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
                  className="p-3 rounded-xl border border-white/[0.07] bg-[#0e1319] flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-white/[0.1] transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-slate-500 w-5">#{idx + 1}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-200">{item.title}</span>
                        <span className="text-xs font-mono font-bold text-slate-400">({item.id})</span>
                      </div>
                      <span className="text-xs text-slate-400 line-clamp-1">{item.scope}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        item.priorityLevel.includes('Urgent')
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          : item.priorityLevel.includes('Revision')
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-emerald-500/20 text-emerald-300 border border-[#a7c4b4]/25'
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
                <IconAlertTriangle className="w-5 h-5 text-rose-300/90" />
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
                    className="p-3.5 rounded-xl border border-rose-500/20 bg-[#0e1319] space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-rose-300 font-mono">
                        {cf.blockerTopic.id}: {cf.blockerTopic.title}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded bg-rose-500/20 text-rose-300/90 font-semibold">
                        Foundational Blocker
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-snug">{cf.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section: Subject Weakness Ranking */}
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-100">Subject Readiness Diagnostic</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {analysis.weakSubjects.map((sm) => (
                <div key={sm.subject.id} className="p-3.5 rounded-xl border border-white/[0.07] bg-[#0e1319] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200">{sm.subject.name}</span>
                    <span className="text-xs font-semibold text-emerald-300/90">{sm.readinessPercent}%</span>
                  </div>
                  <div className="h-2 w-full bg-[#151b22] rounded-full overflow-hidden flex">
                    <div
                      style={{ width: `${(sm.learnt / (sm.total || 1)) * 100}%` }}
                      className="bg-[#a7c4b4]/70"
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
                  <div className="flex justify-between text-xs text-slate-400 pt-1">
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
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-100">Related Knowledge Gap Clusters</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {analysis.clusters.map((c) => (
                  <div key={c.id} className="p-4 rounded-xl border border-white/[0.07] bg-[#0e1319] space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-200">{c.name}</h4>
                      <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                        {c.severity} Gap
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-snug">{c.advice}</p>
                    <span className="text-xs text-slate-500 block pt-1">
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
              className="p-3.5 rounded-xl border border-white/[0.07] bg-white/[0.025] flex items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold font-mono text-emerald-300/90">{t.id}</span>
                  <span className="text-xs font-bold text-slate-200">{t.title}</span>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-slate-400">{t.scope}</p>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-[#a7c4b4]/25 shrink-0">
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
              className="p-3.5 rounded-xl border border-white/[0.07] bg-white/[0.025] flex items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold font-mono text-amber-300/90">{t.id}</span>
                  <span className="text-xs font-bold text-slate-200">{t.title}</span>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-slate-400">{t.scope}</p>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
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
              className="p-3.5 rounded-xl border border-white/[0.07] bg-white/[0.025] flex items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold font-mono text-rose-300/90">{t.id}</span>
                  <span className="text-xs font-bold text-slate-200">{t.title}</span>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-slate-400">{t.scope}</p>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 shrink-0">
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
