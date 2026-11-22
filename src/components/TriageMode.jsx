import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { SUBJECTS, SECTIONS, TOPICS } from '../data/syllabus.js'
import { stateOf } from '../lib/summary.js'

const ORDER = ['done', 'shaky', 'ignorant']

export default function TriageMode({ open, onClose, subjectId, states, setStatus }) {
  const pool = useMemo(
    () => (subjectId ? TOPICS.filter((t) => t.subjectId === subjectId) : TOPICS),
    [subjectId],
  )

  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (!open) return
    const first = pool.findIndex((t) => stateOf(states, t.id).status === 'untriaged')
    setIndex(first === -1 ? 0 : first)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, subjectId])

  const topic = pool[index]
  const doneCount = pool.filter((t) => stateOf(states, t.id).status !== 'untriaged').length

  const go = (delta) => setIndex((i) => Math.min(pool.length - 1, Math.max(0, i + delta)))

  const mark = (status) => {
    if (!topic) return
    setStatus(topic.id, status)
    if (index < pool.length - 1) go(1)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      const k = e.key.toLowerCase()
      if (k === 'escape') onClose()
      else if (k === 'd') mark('done')
      else if (k === 's') mark('shaky')
      else if (k === 'i') mark('ignorant')
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, index, topic])

  if (!open) return null

  const subject = topic ? SUBJECTS.find((s) => s.id === topic.subjectId) : null
  const section = topic ? SECTIONS.find((s) => s.id === topic.sectionId) : null
  const status = topic ? stateOf(states, topic.id).status : 'untriaged'

  return createPortal(
    <div className="fixed inset-0 z-[60] flex flex-col bg-[#0b1220]">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className={`h-1.5 w-1.5 rounded-full ${subject?.dot}`} />
          {subject?.name}
        </div>
        <button
          onClick={onClose}
          className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-400 hover:bg-white/5 hover:text-slate-200"
        >
          Exit
        </button>
      </div>

      <div className="px-4">
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/8">
          <div
            className="h-full rounded-full bg-indigo-400 transition-all"
            style={{ width: `${((index + 1) / pool.length) * 100}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between text-[11px] tabular-nums text-slate-500">
          <span>
            {index + 1} / {pool.length}
          </span>
          <span>{doneCount} triaged</span>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center px-5">
        {topic ? (
          <div className="w-full max-w-lg text-center">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              {section?.name}
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white/[0.06] px-2.5 py-1 text-xs font-bold text-slate-400">
              {topic.id}
            </div>
            <h1 className="mt-4 text-xl font-semibold leading-snug text-slate-100 sm:text-2xl">
              {topic.title}
            </h1>
            {topic.scope && <p className="mt-2 text-sm text-slate-500">{topic.scope}</p>}
            <p className="mt-4 text-[11px] text-slate-600">
              Currently: <span className="font-semibold text-slate-400">{status}</span>
            </p>
          </div>
        ) : (
          <p className="text-sm text-slate-400">Nothing here.</p>
        )}
      </div>

      <div className="px-4 pb-5">
        <div className="mx-auto grid max-w-lg grid-cols-3 gap-2">
          <button
            onClick={() => mark('done')}
            className="rounded-xl border border-emerald-400/20 bg-emerald-500/10 py-4 text-sm font-semibold text-emerald-300 active:scale-[0.98]"
          >
            ✓ Done
            <span className="mt-0.5 block text-[10px] font-normal text-emerald-400/60">key D</span>
          </button>
          <button
            onClick={() => mark('shaky')}
            className="rounded-xl border border-amber-400/20 bg-amber-500/10 py-4 text-sm font-semibold text-amber-300 active:scale-[0.98]"
          >
            ~ Shaky
            <span className="mt-0.5 block text-[10px] font-normal text-amber-400/60">key S</span>
          </button>
          <button
            onClick={() => mark('ignorant')}
            className="rounded-xl border border-rose-400/20 bg-rose-500/10 py-4 text-sm font-semibold text-rose-300 active:scale-[0.98]"
          >
            ✗ Ignorant
            <span className="mt-0.5 block text-[10px] font-normal text-rose-400/60">key I</span>
          </button>
        </div>
        <div className="mx-auto mt-2 grid max-w-lg grid-cols-2 gap-2">
          <button
            onClick={() => go(-1)}
            disabled={index === 0}
            className="rounded-xl bg-white/[0.04] py-2.5 text-xs font-semibold text-slate-400 disabled:opacity-30"
          >
            ← Previous
          </button>
          <button
            onClick={() => go(1)}
            disabled={index >= pool.length - 1}
            className="rounded-xl bg-white/[0.04] py-2.5 text-xs font-semibold text-slate-400 disabled:opacity-30"
          >
            Skip →
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
