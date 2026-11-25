import { useMemo, useState } from 'react'
import { useStore } from '../state/useStore.jsx'
import { GET_SUBJECT_SECTIONS, GET_SUBJECT_TOPICS } from '../data/fullSyllabus.js'
import {
  TOPIC_STATE_META,
  normalizeTopicState,
  readinessFromCounts,
  topicCounts,
} from '../lib/progress.js'
import {
  IconBookOpen,
  IconBrain,
  IconCheck,
  IconChevronRight,
  IconX,
} from '../components/Icons.jsx'

const SELF_OPTIONS = [
  { value: 'untriaged', label: 'Not started' },
  { value: 'learnt', label: 'Studied' },
  { value: 'needs_work', label: 'Needs review' },
  { value: 'yet_to_learn', label: 'Not yet' },
]

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'needs_review', label: 'Review' },
  { id: 'learning', label: 'Learning' },
  { id: 'mastered', label: 'Mastered' },
  { id: 'not_started', label: 'Not started' },
]

export default function SyllabusAssessment({ onOpenTopicLesson }) {
  const { activeSubjects, states, setStatus, bulkSetSection } = useStore()
  const [activeSubjectId, setActiveSubjectId] = useState(activeSubjects[0]?.id || 'english')
  const [filter, setFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [inspectingTopic, setInspectingTopic] = useState(null)
  const [batchOpen, setBatchOpen] = useState(false)
  const [batchIndex, setBatchIndex] = useState(0)

  const currentSubject =
    activeSubjects.find((subject) => subject.id === activeSubjectId) || activeSubjects[0]
  const subjectTopics = useMemo(
    () => GET_SUBJECT_TOPICS(currentSubject?.id),
    [currentSubject?.id],
  )
  const subjectSections = useMemo(
    () => GET_SUBJECT_SECTIONS(currentSubject?.id),
    [currentSubject?.id],
  )
  const counts = useMemo(() => topicCounts(subjectTopics, states), [subjectTopics, states])
  const readiness = useMemo(() => readinessFromCounts(counts), [counts])

  const filteredTopics = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return subjectTopics.filter((topic) => {
      const state = normalizeTopicState(topic.id, states[topic.id])
      if (filter !== 'all' && state.status !== filter) return false
      if (!query) return true
      return (
        topic.title.toLowerCase().includes(query) ||
        topic.scope.toLowerCase().includes(query) ||
        topic.id.toLowerCase().includes(query)
      )
    })
  }, [subjectTopics, states, filter, searchQuery])

  const untriagedTopics = useMemo(
    () =>
      subjectTopics.filter(
        (topic) =>
          normalizeTopicState(topic.id, states[topic.id]).selfStatus === 'untriaged',
      ),
    [subjectTopics, states],
  )
  const batchTopics = useMemo(() => {
    const list = untriagedTopics.length ? untriagedTopics : subjectTopics
    return list.slice(batchIndex, batchIndex + 10)
  }, [untriagedTopics, subjectTopics, batchIndex])

  return (
    <div className="screen">
      <div className="screen-header">
        <div>
          <div className="eyebrow mb-2 border-[#a7c4b4]/20 bg-[#a7c4b4]/10 text-[#b6d1c2]">
            <IconBookOpen className="h-3.5 w-3.5" />
            Learn · Syllabus
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-100 sm:text-2xl">
            Your syllabus, kept honest
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-400">
            Say what you have studied. Practice evidence decides what you have actually mastered.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setBatchIndex(0)
            setBatchOpen(true)
          }}
          className="btn-secondary self-start"
        >
          <IconBrain className="h-4 w-4" />
          Quick triage
        </button>
      </div>

      {/* Subject tabs */}
      <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-xl border border-white/[0.06] bg-white/[0.022] p-1">
        {activeSubjects.map((subject) => {
          const isActive = subject.id === currentSubject?.id
          const subjectCounts = topicCounts(GET_SUBJECT_TOPICS(subject.id), states)
          return (
            <button
              key={subject.id}
              type="button"
              onClick={() => setActiveSubjectId(subject.id)}
              className={`flex min-h-9 shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                isActive
                  ? 'bg-white/[0.08] text-slate-100'
                  : 'text-slate-400 hover:bg-white/[0.035] hover:text-slate-200'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${subject.dot}`} />
              {subject.name}
              <span className="text-slate-500">
                {subjectCounts.mastered}/{subjectCounts.total}
              </span>
            </button>
          )
        })}
      </div>

      {/* Subject summary */}
      <section className="space-y-3 rounded-2xl border border-white/[0.07] bg-white/[0.022] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">{currentSubject?.name}</h2>
            <p className="text-xs text-slate-500">
              {counts.mastered} mastered · {counts.needsReview} need review · {counts.learning}{' '}
              learning · {counts.notStarted} untouched
            </p>
          </div>
          <span className="text-xs text-slate-400">{readiness.classifiedPercent}% classified</span>
        </div>
        <div className="flex h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
          <div
            style={{ width: `${(counts.mastered / (counts.total || 1)) * 100}%` }}
            className="bg-emerald-400/60"
          />
          <div
            style={{ width: `${(counts.needsReview / (counts.total || 1)) * 100}%` }}
            className="bg-amber-400/55"
          />
          <div
            style={{ width: `${(counts.learning / (counts.total || 1)) * 100}%` }}
            className="bg-sky-400/40"
          />
        </div>

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <div className="no-scrollbar flex gap-1 overflow-x-auto">
            {FILTERS.map((item) => {
              const count =
                item.id === 'all'
                  ? counts.total
                  : item.id === 'needs_review'
                  ? counts.needsReview
                  : item.id === 'learning'
                  ? counts.learning
                  : item.id === 'mastered'
                  ? counts.mastered
                  : counts.notStarted
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`min-h-8 shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    filter === item.id
                      ? 'bg-white/[0.08] text-slate-100'
                      : 'text-slate-500 hover:bg-white/[0.03] hover:text-slate-300'
                  }`}
                >
                  {item.label}
                  <span className="ml-1 text-slate-500">{count}</span>
                </button>
              )
            })}
          </div>

          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder={`Search ${currentSubject?.name}…`}
            className="w-full rounded-xl border border-white/[0.08] bg-[#0e1319] px-3 py-2 text-sm text-slate-200 placeholder-slate-600 outline-none focus:border-[#a7c4b4]/45 sm:w-56"
          />
        </div>
      </section>

      {/* Sections */}
      <div className="space-y-4">
        {subjectSections.map((section) => {
          const sectionTopics = filteredTopics.filter(
            (topic) => topic.sectionId === section.id,
          )
          if (!sectionTopics.length) return null

          return (
            <section
              key={section.id}
              className="overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.022]"
            >
              <header className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] px-4 py-3">
                <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-400">
                  {section.name}
                </h3>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">{sectionTopics.length} topics</span>
                  <button
                    type="button"
                    onClick={() => bulkSetSection(sectionTopics, 'learnt')}
                    className="rounded-md border border-white/[0.07] px-2 py-1 text-xs text-slate-400 transition hover:border-white/15 hover:text-slate-200"
                  >
                    Mark studied
                  </button>
                </div>
              </header>

              <div className="divide-y divide-white/[0.05]">
                {sectionTopics.map((topic) => {
                  const state = normalizeTopicState(topic.id, states[topic.id])
                  const meta = TOPIC_STATE_META[state.status]
                  return (
                    <div
                      key={topic.id}
                      className="flex flex-col gap-3 px-4 py-3.5 transition hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <button
                        type="button"
                        onClick={() => setInspectingTopic(topic)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <span className="flex flex-wrap items-center gap-2">
                          <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                          <span className="font-mono text-xs text-slate-500">{topic.id}</span>
                          <span className="text-sm font-medium text-slate-200">
                            {topic.title}
                          </span>
                          {state.verifiedMastered && (
                            <span className="rounded-md bg-emerald-400/10 px-1.5 py-0.5 text-xs text-emerald-200">
                              verified
                            </span>
                          )}
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-slate-500">
                          {topic.scope}
                        </span>
                        <span className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                          <span className={meta.textClass}>{meta.label}</span>
                          {state.totalQuestions > 0 && (
                            <span className="text-slate-500">
                              {Math.round((state.accuracy || 0) * 100)}% accuracy ·{' '}
                              {state.attempts} attempts
                            </span>
                          )}
                        </span>
                      </button>

                      <div className="flex shrink-0 items-center gap-2">
                        <label className="sr-only" htmlFor={`status-${topic.id}`}>
                          Study status for {topic.title}
                        </label>
                        <select
                          id={`status-${topic.id}`}
                          value={state.selfStatus}
                          onChange={(event) => setStatus(topic.id, event.target.value)}
                          className="min-h-9 rounded-lg border border-white/[0.08] bg-[#0e1319] px-2.5 py-1.5 text-xs text-slate-300 outline-none focus:border-[#a7c4b4]/45"
                        >
                          {SELF_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                        {onOpenTopicLesson && (
                          <button
                            type="button"
                            onClick={() => onOpenTopicLesson(topic.id)}
                            title={`Open lesson for ${topic.title}`}
                            className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-white/[0.07] px-2.5 text-xs text-slate-400 transition hover:border-white/15 hover:text-slate-200"
                          >
                            Learn
                            <IconChevronRight className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )
        })}

        {filteredTopics.length === 0 && (
          <div className="rounded-2xl border border-dashed border-white/[0.08] py-12 text-center">
            <p className="text-sm text-slate-400">No topics match this filter.</p>
            <button
              type="button"
              onClick={() => {
                setFilter('all')
                setSearchQuery('')
              }}
              className="mt-2 text-xs font-medium text-[#b6d1c2]"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Topic detail */}
      {inspectingTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/[0.1] bg-[#151b22] p-5">
            <div className="flex items-start justify-between gap-3 border-b border-white/[0.07] pb-3">
              <div>
                <span className="font-mono text-xs text-slate-500">{inspectingTopic.id}</span>
                <h3 className="text-base font-semibold text-slate-100">{inspectingTopic.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectingTopic(null)}
                className="rounded-lg p-1 text-slate-500 hover:text-slate-200"
                aria-label="Close topic details"
              >
                <IconX className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <p className="section-label mb-1">Official syllabus scope</p>
                <p className="rounded-xl border border-white/[0.06] bg-[#0e1319]/70 p-3 text-sm leading-relaxed text-slate-300">
                  {inspectingTopic.scope}
                </p>
              </div>

              {inspectingTopic.objectives?.length > 0 && (
                <div>
                  <p className="section-label mb-1.5">Learning objectives</p>
                  <ul className="space-y-1.5 text-sm text-slate-300">
                    {inspectingTopic.objectives.map((objective, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#a7c4b4]/70" />
                        <span>{objective}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {(() => {
                const state = normalizeTopicState(inspectingTopic.id, states[inspectingTopic.id])
                return (
                  <div className="rounded-xl border border-white/[0.06] bg-[#0e1319]/70 p-3">
                    <p className="section-label mb-1.5">Evidence</p>
                    {state.totalQuestions > 0 ? (
                      <p className="text-sm text-slate-300">
                        {state.attempts} attempts · {Math.round((state.accuracy || 0) * 100)}%
                        accuracy
                        {state.verifiedMastered ? ' · verified mastery' : ''}
                      </p>
                    ) : (
                      <p className="text-sm text-slate-500">
                        No practice evidence yet. Self-report is not mastery.
                      </p>
                    )}
                  </div>
                )
              })()}

              <div className="flex flex-col gap-2 border-t border-white/[0.07] pt-4 sm:flex-row">
                {onOpenTopicLesson && (
                  <button
                    type="button"
                    onClick={() => {
                      const topicId = inspectingTopic.id
                      setInspectingTopic(null)
                      onOpenTopicLesson(topicId)
                    }}
                    className="btn-primary flex-1"
                  >
                    <IconBookOpen className="h-4 w-4" />
                    Open lesson
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setStatus(inspectingTopic.id, 'learnt')}
                  className="btn-secondary flex-1"
                >
                  <IconCheck className="h-4 w-4" />
                  Mark studied
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick triage */}
      {batchOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm">
          <div className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#151b22]">
            <header className="flex items-start justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-100">
                  Quick triage · {currentSubject?.name}
                </h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  This sets your self-report only. Practice still decides mastery.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBatchOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:text-slate-200"
                aria-label="Close triage"
              >
                <IconX className="h-5 w-5" />
              </button>
            </header>

            <div className="flex-1 divide-y divide-white/[0.05] overflow-y-auto px-5">
              {batchTopics.map((topic, index) => {
                const state = normalizeTopicState(topic.id, states[topic.id])
                return (
                  <div key={topic.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="truncate text-sm text-slate-200">
                        <span className="mr-1.5 font-mono text-xs text-slate-500">
                          {batchIndex + index + 1}.
                        </span>
                        {topic.title}
                      </p>
                      <p className="truncate text-xs text-slate-500">{topic.scope}</p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      {[
                        { value: 'learnt', label: 'Studied' },
                        { value: 'needs_work', label: 'Review' },
                        { value: 'yet_to_learn', label: 'Not yet' },
                      ].map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setStatus(topic.id, option.value)}
                          className={`min-h-8 rounded-lg border px-2 py-1 text-xs transition ${
                            state.selfStatus === option.value
                              ? 'border-[#a7c4b4]/35 bg-[#a7c4b4]/10 text-[#d7e8de]'
                              : 'border-white/[0.07] text-slate-400 hover:border-white/15 hover:text-slate-200'
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>

            <footer className="flex items-center justify-between gap-3 border-t border-white/[0.07] bg-white/[0.02] px-5 py-4">
              <span className="text-xs text-slate-500">
                Batch {Math.floor(batchIndex / 10) + 1} of{' '}
                {Math.max(1, Math.ceil(subjectTopics.length / 10))}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={batchIndex === 0}
                  onClick={() => setBatchIndex(Math.max(0, batchIndex - 10))}
                  className="btn-secondary disabled:opacity-40"
                >
                  Back
                </button>
                {batchIndex + 10 < subjectTopics.length ? (
                  <button
                    type="button"
                    onClick={() => setBatchIndex(batchIndex + 10)}
                    className="btn-primary"
                  >
                    Next 10
                    <IconChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setBatchOpen(false)}
                    className="btn-primary"
                  >
                    Finish
                  </button>
                )}
              </div>
            </footer>
          </div>
        </div>
      )}
    </div>
  )
}
