import { useMemo, useState } from 'react'
import Modal from './Modal.jsx'
import { SUBJECTS } from '../data/syllabus.js'
import { buildSummary } from '../lib/summary.js'

function Stat({ label, value, tone = 'text-slate-100' }) {
  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2.5">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className={`mt-0.5 text-xl font-semibold tabular-nums ${tone}`}>{value}</p>
    </div>
  )
}

function TriageTab({ summary }) {
  const { perSubject, totals, biggestHole, startHere } = summary
  const holeName = SUBJECTS.find((s) => s.id === biggestHole?.subjectId)?.name

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Done" value={totals.done} tone="text-emerald-300" />
        <Stat label="Shaky" value={totals.shaky} tone="text-amber-300" />
        <Stat label="Ignorant" value={totals.ignorant} tone="text-rose-300" />
        <Stat label="Untriaged" value={totals.untriaged} tone="text-slate-400" />
      </div>

      <div className="overflow-x-auto rounded-xl border border-white/5">
        <table className="w-full min-w-[420px] text-left text-xs">
          <thead className="bg-white/[0.03] text-[10px] uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-3 py-2 font-semibold">Subject</th>
              <th className="px-2 py-2 text-center font-semibold text-emerald-400/80">Done</th>
              <th className="px-2 py-2 text-center font-semibold text-amber-400/80">Shaky</th>
              <th className="px-2 py-2 text-center font-semibold text-rose-400/80">Ignorant</th>
              <th className="px-2 py-2 text-center font-semibold">Untriaged</th>
              <th className="px-3 py-2 text-right font-semibold">Mastery</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {perSubject.map((s) => {
              const subject = SUBJECTS.find((x) => x.id === s.subjectId)
              return (
                <tr key={s.subjectId}>
                  <td className="px-3 py-2">
                    <span className="flex items-center gap-1.5 text-slate-200">
                      <span className={`h-1.5 w-1.5 rounded-full ${subject.dot}`} />
                      {subject.name}
                    </span>
                  </td>
                  <td className="px-2 py-2 text-center tabular-nums text-slate-300">{s.done}</td>
                  <td className="px-2 py-2 text-center tabular-nums text-slate-300">{s.shaky}</td>
                  <td className="px-2 py-2 text-center tabular-nums text-slate-300">{s.ignorant}</td>
                  <td className="px-2 py-2 text-center tabular-nums text-slate-500">{s.untriaged}</td>
                  <td className="px-3 py-2 text-right tabular-nums font-semibold text-slate-200">
                    {s.masteryPct}%
                  </td>
                </tr>
              )
            })}
          </tbody>
          <tfoot className="bg-white/[0.03] text-[11px] font-semibold">
            <tr>
              <td className="px-3 py-2 text-slate-300">Total</td>
              <td className="px-2 py-2 text-center tabular-nums text-emerald-300">{totals.done}</td>
              <td className="px-2 py-2 text-center tabular-nums text-amber-300">{totals.shaky}</td>
              <td className="px-2 py-2 text-center tabular-nums text-rose-300">{totals.ignorant}</td>
              <td className="px-2 py-2 text-center tabular-nums text-slate-400">{totals.untriaged}</td>
              <td className="px-3 py-2 text-right tabular-nums text-slate-200">
                {Math.round((totals.projected / 400) * 100)}%
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="rounded-xl border border-white/5 bg-white/[0.02] px-3 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            Projected aggregate
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-100">
            {totals.projected}
            <span className="text-sm font-normal text-slate-500"> / 400</span>
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            If all “Shaky” fixed:{' '}
            <span className="font-semibold text-emerald-300">{totals.projectedIfShakyFixed}</span>
          </p>
        </div>
        <div className="rounded-xl border border-rose-400/15 bg-rose-500/[0.06] px-3 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-rose-300/70">
            Biggest hole
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-100">{holeName || '—'}</p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            {biggestHole ? `${biggestHole.ignorant} topics marked ignorant` : 'Nothing marked yet'}
          </p>
        </div>
      </div>

      <div>
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          Start here — highest priority
        </p>
        {startHere.length === 0 ? (
          <p className="rounded-xl border border-white/5 bg-white/[0.02] px-3 py-3 text-xs text-slate-400">
            Everything is triaged. Move to revision.
          </p>
        ) : (
          <ol className="space-y-1">
            {startHere.map(({ topic }, i) => (
              <li
                key={topic.id}
                className="flex items-center gap-2 rounded-lg bg-white/[0.02] px-2.5 py-1.5 text-xs"
              >
                <span className="w-4 text-right tabular-nums text-slate-600">{i + 1}</span>
                <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-bold text-slate-400">
                  {topic.id}
                </span>
                <span className="truncate text-slate-200">{topic.title}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  )
}

function Placeholder({ phase, text }) {
  return (
    <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-10 text-center">
      <p className="text-sm font-medium text-slate-300">{text}</p>
      <p className="mt-1 text-xs text-slate-500">Unlocks in Phase {phase}.</p>
    </div>
  )
}

export default function SummaryPanel({ open, onClose, settings, states }) {
  const [tab, setTab] = useState('triage')
  const [copied, setCopied] = useState(false)
  const summary = useMemo(() => buildSummary({ settings, states }), [settings, states])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary.text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = summary.text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    }
  }

  const tabs = [
    { id: 'triage', label: 'Triage' },
    { id: 'today', label: 'Today' },
    { id: 'progress', label: 'Progress' },
  ]

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Your summary"
      subtitle="What your triage actually says"
      size="lg"
      footer={
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] text-slate-500">
            {summary.totals.done + summary.totals.shaky + summary.totals.ignorant} of{' '}
            {summary.totals.total} triaged
          </p>
          <button
            onClick={copy}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              copied
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'bg-white/[0.07] text-slate-200 hover:bg-white/[0.12]'
            }`}
          >
            {copied ? 'Copied ✓' : 'Copy as text'}
          </button>
        </div>
      }
    >
      <div className="mb-4 flex gap-1 rounded-xl bg-white/[0.03] p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === t.id ? 'bg-white/[0.09] text-slate-100' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'triage' && <TriageTab summary={summary} />}
      {tab === 'today' && <Placeholder phase={2} text="Today's study log" />}
      {tab === 'progress' && <Placeholder phase={4} text="Mastery and mock history" />}
    </Modal>
  )
}
