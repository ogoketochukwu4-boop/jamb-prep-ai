import { useState, useMemo } from 'react'
import { useStore } from '../state/useStore.jsx'
import { GET_SUBJECT_TOPICS, GET_SUBJECT_SECTIONS } from '../data/fullSyllabus.js'
import {
  IconCheckCircle,
  IconAlertTriangle,
  IconClock,
  IconChevronRight,
  IconChevronLeft,
  IconX,
  IconBrain,
  IconTarget,
} from '../components/Icons.jsx'

export default function SyllabusAssessment({ onOpenTopicLesson }) {
  const { activeSubjects, states, setStatus, bulkSetSection } = useStore()
  
  // Selected subject tab (default to first active subject)
  const [activeSubjectId, setActiveSubjectId] = useState(activeSubjects[0]?.id || 'english')
  const [filterStatus, setFilterStatus] = useState('all') // 'all' | 'learnt' | 'needs_work' | 'yet_to_learn' | 'untriaged'
  const [searchQuery, setSearchQuery] = useState('')
  const [batchModalOpen, setBatchModalOpen] = useState(false)
  const [batchIndex, setBatchIndex] = useState(0)
  const [inspectingTopic, setInspectingTopic] = useState(null)

  // Ensure activeSubjectId is valid among activeSubjects
  const currentSubject = activeSubjects.find((s) => s.id === activeSubjectId) || activeSubjects[0]
  const subjectTopics = useMemo(() => GET_SUBJECT_TOPICS(currentSubject?.id), [currentSubject?.id])
  const subjectSections = useMemo(() => GET_SUBJECT_SECTIONS(currentSubject?.id), [currentSubject?.id])

  // Filter topics
  const filteredTopics = useMemo(() => {
    return subjectTopics.filter((t) => {
      const state = states[t.id]?.status || 'untriaged'
      const matchesStatus = filterStatus === 'all' || state === filterStatus
      const matchesSearch =
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.scope.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.id.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesStatus && matchesSearch
    })
  }, [subjectTopics, states, filterStatus, searchQuery])

  // Subject topic counts
  const counts = useMemo(() => {
    const c = { total: subjectTopics.length, learnt: 0, needs_work: 0, yet_to_learn: 0, untriaged: 0 }
    subjectTopics.forEach((t) => {
      const st = states[t.id]?.status || 'untriaged'
      if (c[st] !== undefined) c[st] += 1
      else c.untriaged += 1
    })
    return c
  }, [subjectTopics, states])

  // Untriaged topics for batch assessment
  const untriagedTopics = useMemo(() => {
    return subjectTopics.filter((t) => (states[t.id]?.status || 'untriaged') === 'untriaged')
  }, [subjectTopics, states])

  const currentBatch = useMemo(() => {
    const list = untriagedTopics.length > 0 ? untriagedTopics : subjectTopics
    return list.slice(batchIndex, batchIndex + 10)
  }, [untriagedTopics, subjectTopics, batchIndex])

  return (
    <div className="screen">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-100 sm:text-2xl">
            Syllabus Knowledge Assessment
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-slate-400">
            Evaluate your true understanding topic by topic across your 4 chosen subjects.
          </p>
        </div>

        {/* Batch Assessment Button */}
        <button
          type="button"
          onClick={() => {
            setBatchIndex(0)
            setBatchModalOpen(true)
          }}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#a7c4b4] text-[#0f1a16] hover:bg-[#b6d1c2] transition"
        >
          <IconBrain className="w-4 h-4" />
          <span>Batch Assess 10 Topics</span>
        </button>
      </div>

      {/* 4 Subjects Navigation Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 border-b border-white/[0.07]">
        {activeSubjects.map((s) => {
          const isActive = s.id === currentSubject?.id
          const sTopics = GET_SUBJECT_TOPICS(s.id)
          const sLearnt = sTopics.filter((t) => states[t.id]?.status === 'learnt').length
          const sPercent = sTopics.length > 0 ? Math.round((sLearnt / sTopics.length) * 100) : 0

          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveSubjectId(s.id)}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-t-xl text-xs font-bold transition border-t border-l border-r ${
                isActive
                  ? 'bg-[#151b22] border-white/[0.1] text-slate-100'
                  : 'bg-[#0e1319]/60 border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/[0.025]'
              }`}
            >
              <span className={`h-2.5 w-2.5 rounded-full ${s.dot}`} />
              <span>{s.name}</span>
              <span className="text-xs font-semibold px-1.5 py-0.5 rounded-md bg-white/[0.06] text-slate-300">
                {sPercent}%
              </span>
            </button>
          )
        })}
      </div>

      {/* Subject Stats & Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
        {/* Quick status filters */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setFilterStatus('all')}
            className={`px-3 py-1.5 rounded-xl font-bold transition ${
              filterStatus === 'all'
                ? 'bg-white/[0.06] text-slate-100 border border-white/[0.1]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All ({counts.total})
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus('learnt')}
            className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
              filterStatus === 'learnt'
                ? 'bg-emerald-500/20 text-emerald-300 border border-[#a7c4b4]/25'
                : 'text-slate-400 hover:text-emerald-200'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Learnt ({counts.learnt})
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus('needs_work')}
            className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
              filterStatus === 'needs_work'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-amber-300/90'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Needs Work ({counts.needs_work})
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus('yet_to_learn')}
            className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
              filterStatus === 'yet_to_learn'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                : 'text-slate-400 hover:text-rose-300/90'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-rose-500" />
            Yet to Learn ({counts.yet_to_learn})
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus('untriaged')}
            className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
              filterStatus === 'untriaged'
                ? 'bg-white/[0.09] text-slate-200 border border-white/[0.16]'
                : 'text-slate-400 hover:text-slate-300'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-slate-600" />
            Untriaged ({counts.untriaged})
          </button>
        </div>

        {/* Search */}
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={`Search ${currentSubject?.name} topics...`}
          className="rounded-xl border border-white/[0.1] bg-[#0e1319] px-3.5 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:border-[#a7c4b4]/50 focus:outline-none w-full md:w-64"
        />
      </div>

      {/* Sections and Topics Accordion/List */}
      <div className="space-y-6">
        {subjectSections.map((section) => {
          const sectionTopics = filteredTopics.filter((t) => t.sectionId === section.id)
          if (sectionTopics.length === 0) return null

          return (
            <div key={section.id} className="rounded-2xl border border-white/[0.07] bg-white/[0.025] overflow-hidden">
              {/* Section Header */}
              <div className="flex items-center justify-between px-4 py-3 bg-white/[0.03] border-b border-white/[0.07]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  {section.name}
                </h3>
                
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-medium">
                    {sectionTopics.length} topics
                  </span>
                  {/* Bulk action buttons */}
                  <div className="hidden sm:flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => bulkSetSection(sectionTopics, 'learnt')}
                      className="text-xs px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300/90 hover:bg-emerald-500/20 border border-[#a7c4b4]/25"
                    >
                      All Learnt
                    </button>
                    <button
                      type="button"
                      onClick={() => bulkSetSection(sectionTopics, 'needs_work')}
                      className="text-xs px-2 py-0.5 rounded bg-amber-500/10 text-amber-300/90 hover:bg-amber-500/20 border border-amber-500/30"
                    >
                      All Need Work
                    </button>
                  </div>
                </div>
              </div>

              {/* Topics Rows */}
              <div className="divide-y divide-slate-800/60">
                {sectionTopics.map((topic) => {
                  const state = states[topic.id]?.status || 'untriaged'

                  return (
                    <div
                      key={topic.id}
                      className="p-3.5 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/[0.03] transition"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-400 font-mono">
                            {topic.id}
                          </span>
                          <button
                            type="button"
                            onClick={() => setInspectingTopic(topic)}
                            className="text-xs sm:text-sm font-bold text-slate-200 hover:text-emerald-200 transition text-left"
                          >
                            {topic.title}
                          </button>
                        </div>
                        <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                          {topic.scope}
                        </p>
                      </div>

                      {/* 3 Status Selector Buttons (Green, Amber, Red) */}
                      <div className="flex items-center gap-1.5 shrink-0 self-start sm:self-center">
                        {/* Green: Learnt */}
                        <button
                          type="button"
                          onClick={() => setStatus(topic.id, 'learnt')}
                          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${
                            state === 'learnt'
                              ? 'bg-[#a7c4b4] text-[#0f1a16]'
                              : 'bg-white/[0.06] text-slate-400 hover:text-emerald-300 hover:bg-emerald-500/15'
                          }`}
                        >
                          <IconCheckCircle className="w-3.5 h-3.5" />
                          <span>Learnt</span>
                        </button>

                        {/* Amber: Needs Work */}
                        <button
                          type="button"
                          onClick={() => setStatus(topic.id, 'needs_work')}
                          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${
                            state === 'needs_work'
                              ? 'bg-amber-500 text-slate-950'
                              : 'bg-white/[0.06] text-slate-400 hover:text-amber-300 hover:bg-amber-500/15'
                          }`}
                        >
                          <IconAlertTriangle className="w-3.5 h-3.5" />
                          <span>Needs Work</span>
                        </button>

                        {/* Red: Yet to Learn */}
                        <button
                          type="button"
                          onClick={() => setStatus(topic.id, 'yet_to_learn')}
                          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${
                            state === 'yet_to_learn'
                              ? 'bg-rose-400/15 text-rose-200 border border-rose-400/30'
                              : 'bg-white/[0.06] text-slate-400 hover:text-rose-300 hover:bg-rose-500/15'
                          }`}
                        >
                          <IconClock className="w-3.5 h-3.5" />
                          <span>Yet to Learn</span>
                        </button>

                        {/* Details popup button */}
                        <button
                          type="button"
                          onClick={() => setInspectingTopic(topic)}
                          title="View topic learning objectives"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-white/[0.06] ml-1"
                        >
                          <IconChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}

        {filteredTopics.length === 0 && (
          <div className="text-center py-12 rounded-2xl border border-dashed border-white/[0.07]">
            <p className="text-sm font-semibold text-slate-400">No topics match your filter or search.</p>
            <button
              type="button"
              onClick={() => {
                setFilterStatus('all')
                setSearchQuery('')
              }}
              className="mt-2 text-xs font-bold text-emerald-300/90 underline"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* Inspecting Topic Details Modal */}
      {inspectingTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-pop">
          <div className="w-full max-w-lg rounded-2xl border border-white/[0.1] bg-[#151b22] p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
              <div>
                <span className="text-xs font-mono font-bold text-emerald-300/90">{inspectingTopic.id}</span>
                <h3 className="text-base font-bold text-slate-100">{inspectingTopic.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectingTopic(null)}
                className="text-slate-400 hover:text-slate-200"
              >
                <IconX className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase text-slate-400 mb-1">Official Syllabus Scope</h4>
              <p className="text-xs text-slate-300 leading-relaxed bg-[#0e1319] p-2.5 rounded-xl border border-white/[0.07]">
                {inspectingTopic.scope}
              </p>
            </div>

            {inspectingTopic.objectives && inspectingTopic.objectives.length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase text-slate-400 mb-1.5">Learning Objectives</h4>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {inspectingTopic.objectives.map((obj, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-emerald-300/90 font-bold">•</span>
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Assessment Quick Trigger */}
            <div className="pt-3 border-t border-white/[0.07]">
              <span className="text-xs font-semibold text-slate-400 block mb-2">Mark your current status:</span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStatus(inspectingTopic.id, 'learnt')
                    setInspectingTopic(null)
                  }}
                  className="py-2 rounded-xl text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-[#a7c4b4]/25 hover:bg-[#a7c4b4]/30 hover:text-[#dbe9e1] transition"
                >
                  Learnt (Understood)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStatus(inspectingTopic.id, 'needs_work')
                    setInspectingTopic(null)
                  }}
                  className="py-2 rounded-xl text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500 hover:text-slate-950 transition"
                >
                  Needs Work
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStatus(inspectingTopic.id, 'yet_to_learn')
                    setInspectingTopic(null)
                  }}
                  className="py-2 rounded-xl text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500 hover:text-white transition"
                >
                  Yet to Learn
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 10-Topic Batch Assessment Wizard */}
      {batchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-pop">
          <div className="w-full max-w-xl flex flex-col rounded-2xl border border-white/[0.1] bg-[#151b22] overflow-hidden max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
              <div>
                <h3 className="text-sm font-bold text-slate-100">
                  Batch Knowledge Triage — {currentSubject?.name}
                </h3>
                <p className="text-xs text-slate-400">
                  Assess 10 topics rapidly to calibrate your study plan
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBatchModalOpen(false)}
                className="text-slate-400 hover:text-slate-200"
              >
                <IconX className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 divide-y divide-slate-800">
              {currentBatch.map((topic, i) => {
                const currentStatus = states[topic.id]?.status || 'untriaged'

                return (
                  <div key={topic.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex-1 min-w-0 pr-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-mono font-bold text-slate-500">{batchIndex + i + 1}.</span>
                        <h4 className="text-xs font-bold text-slate-200 truncate">{topic.title}</h4>
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{topic.scope}</p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setStatus(topic.id, 'learnt')}
                        className={`px-2 py-1 rounded text-xs font-bold transition ${
                          currentStatus === 'learnt'
                            ? 'bg-[#a7c4b4] text-[#0f1a16] font-semibold'
                            : 'bg-white/[0.06] text-slate-400 hover:bg-emerald-500/20 hover:text-emerald-300'
                        }`}
                      >
                        Learnt
                      </button>
                      <button
                        type="button"
                        onClick={() => setStatus(topic.id, 'needs_work')}
                        className={`px-2 py-1 rounded text-xs font-bold transition ${
                          currentStatus === 'needs_work'
                            ? 'bg-amber-500 text-slate-950 font-semibold'
                            : 'bg-white/[0.06] text-slate-400 hover:bg-amber-500/20 hover:text-amber-300'
                        }`}
                      >
                        Needs Work
                      </button>
                      <button
                        type="button"
                        onClick={() => setStatus(topic.id, 'yet_to_learn')}
                        className={`px-2 py-1 rounded text-xs font-bold transition ${
                          currentStatus === 'yet_to_learn'
                            ? 'bg-rose-400/15 text-rose-200 border border-rose-400/30 font-semibold'
                            : 'bg-white/[0.06] text-slate-400 hover:bg-rose-500/20 hover:text-rose-300'
                        }`}
                      >
                        Yet to Learn
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.07] px-5 py-4 bg-white/[0.03]">
              <span className="text-xs text-slate-400">
                Batch {Math.floor(batchIndex / 10) + 1} of {Math.ceil(subjectTopics.length / 10)}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={batchIndex === 0}
                  onClick={() => setBatchIndex(Math.max(0, batchIndex - 10))}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/[0.06] text-slate-300 disabled:opacity-40"
                >
                  Previous 10
                </button>
                {batchIndex + 10 < subjectTopics.length ? (
                  <button
                    type="button"
                    onClick={() => setBatchIndex(batchIndex + 10)}
                    className="px-4 py-1.5 rounded-xl text-xs font-bold bg-[#a7c4b4] text-[#0f1a16] hover:bg-[#b6d1c2]"
                  >
                    Next 10 →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setBatchModalOpen(false)}
                    className="px-4 py-1.5 rounded-xl text-xs font-bold bg-[#a7c4b4] text-[#0f1a16] hover:bg-[#b6d1c2]"
                  >
                    Finish Batch
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
