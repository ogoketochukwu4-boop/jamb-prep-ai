import { SUBJECTS } from '../data/syllabus.js'
import { subjectStats } from '../lib/summary.js'
import ProgressBar from './ProgressBar.jsx'

const BAR = {
  indigo: 'bg-indigo-400',
  emerald: 'bg-emerald-400',
  sky: 'bg-sky-400',
  amber: 'bg-amber-400',
}

export default function SubjectTabs({ active, onChange, states }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {SUBJECTS.map((s) => {
        const stats = subjectStats(states, s.id)
        const isActive = active === s.id
        return (
          <button
            key={s.id}
            onClick={() => onChange(s.id)}
            className={`rounded-xl border px-3 py-2.5 text-left transition ${
              isActive
                ? `border-white/15 bg-white/[0.06] ${s.text}`
                : 'border-white/5 bg-white/[0.02] text-slate-400 hover:bg-white/[0.04]'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
              <span className="truncate text-[11px] font-semibold uppercase tracking-wide">
                {s.name}
              </span>
            </div>
            <div className="mt-1.5 flex items-baseline justify-between">
              <span className="text-lg font-semibold tabular-nums text-slate-100">
                {stats.masteryPct}
                <span className="text-[10px] font-normal text-slate-500">%</span>
              </span>
              <span className="text-[10px] tabular-nums text-slate-500">
                {stats.done}/{stats.total}
              </span>
            </div>
            <ProgressBar value={stats.masteryPct} colorClass={BAR[s.accent]} className="mt-1.5" />
          </button>
        )
      })}
    </div>
  )
}
