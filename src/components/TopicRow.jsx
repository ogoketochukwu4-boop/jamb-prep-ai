const OPTIONS = [
  { key: 'done', label: 'Done', mark: '✓', active: 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50' },
  { key: 'shaky', label: 'Shaky', mark: '~', active: 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/50' },
  { key: 'ignorant', label: 'Ignorant', mark: '✗', active: 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/50' },
]

export default function TopicRow({ topic, status, onSet }) {
  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3 transition hover:border-white/10">
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 inline-flex min-w-9 justify-center rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-slate-400">
          {topic.id}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-medium leading-snug text-slate-100">{topic.title}</p>
          {topic.scope && (
            <p className="mt-0.5 text-[11px] leading-snug text-slate-500">{topic.scope}</p>
          )}
        </div>
      </div>

      <div className="mt-2.5 grid grid-cols-3 gap-1.5">
        {OPTIONS.map((o) => {
          const isActive = status === o.key
          return (
            <button
              key={o.key}
              onClick={() => onSet(topic.id, isActive ? 'untriaged' : o.key)}
              aria-pressed={isActive}
              className={`flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition ${
                isActive
                  ? o.active
                  : 'bg-white/[0.03] text-slate-500 hover:bg-white/[0.06] hover:text-slate-300'
              }`}
            >
              <span aria-hidden="true">{o.mark}</span>
              {o.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
