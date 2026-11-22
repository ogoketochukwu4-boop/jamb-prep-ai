import { useMemo, useState } from 'react'
import SubjectTabs from '../components/SubjectTabs.jsx'
import TopicRow from '../components/TopicRow.jsx'
import { SECTIONS, SECTION_TOPICS, SUBJECTS } from '../data/syllabus.js'
import { stateOf, subjectStats } from '../lib/summary.js'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'untriaged', label: 'Untriaged' },
  { id: 'ignorant', label: 'Ignorant' },
  { id: 'shaky', label: 'Shaky' },
  { id: 'done', label: 'Done' },
]

export default function Triage({ states, setStatus, bulkSetSection }) {
  const [activeSubject, setActiveSubject] = useState('english')
  const [filter, setFilter] = useState('all')

  const sections = useMemo(
    () => SECTIONS.filter((s) => s.subjectId === activeSubject),
    [activeSubject],
  )

  const stats = subjectStats(states, activeSubject)
  const subject = SUBJECTS.find((s) => s.id === activeSubject)

  const matches = (topic) => {
    const status = stateOf(states, topic.id).status
    return filter === 'all' ? true : status === filter
  }

  const visibleCount = sections.reduce(
    (n, s) => n + (SECTION_TOPICS[s.id] || []).filter(matches).length,
    0,
  )

  return (
    <div className="space-y-4">
      <SubjectTabs active={activeSubject} onChange={setActiveSubject} states={states} />

      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                filter === f.id
                  ? 'bg-white/[0.1] text-slate-100'
                  : 'bg-white/[0.03] text-slate-500 hover:text-slate-300'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <span className="shrink-0 text-[11px] tabular-nums text-slate-600">
          {visibleCount} shown
        </span>
      </div>

      <div className="space-y-5">
        {sections.map((section) => {
          const topics = (SECTION_TOPICS[section.id] || []).filter(matches)
          const all = SECTION_TOPICS[section.id] || []
          const doneInSection = all.filter((t) => stateOf(states, t.id).status !== 'untriaged').length

          if (topics.length === 0) return null

          return (
            <section key={section.id}>
              <div className="mb-2 flex items-center justify-between gap-2">
                <h2 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  {section.name}
                </h2>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] tabular-nums text-slate-600">
                    {doneInSection}/{all.length}
                  </span>
                  <button
                    onClick={() => bulkSetSection(section.id, 'done')}
                    className="rounded-md bg-white/[0.04] px-2 py-0.5 text-[10px] font-semibold text-slate-400 hover:bg-emerald-500/15 hover:text-emerald-300"
                  >
                    All done
                  </button>
                  <button
                    onClick={() => bulkSetSection(section.id, 'untriaged')}
                    className="rounded-md bg-white/[0.04] px-2 py-0.5 text-[10px] font-semibold text-slate-500 hover:bg-white/[0.08]"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {topics.map((topic) => (
                  <TopicRow
                    key={topic.id}
                    topic={topic}
                    status={stateOf(states, topic.id).status}
                    onSet={setStatus}
                  />
                ))}
              </div>
            </section>
          )
        })}

        {visibleCount === 0 && (
          <div className="rounded-xl border border-dashed border-white/10 px-4 py-10 text-center">
            <p className="text-sm text-slate-400">
              Nothing marked “{FILTERS.find((f) => f.id === filter)?.label}” in {subject?.name}.
            </p>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2.5 text-[11px] text-slate-500">
        <span className="font-semibold text-slate-400">{subject?.name}</span> · {stats.done} done ·{' '}
        {stats.shaky} shaky · {stats.ignorant} ignorant · {stats.untriaged} untriaged
      </div>
    </div>
  )
}
