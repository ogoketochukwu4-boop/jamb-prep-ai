import React from 'react'
import {
  IconSettings,
  IconFlame,
  IconTarget,
  IconGraduationCap,
  IconUser,
} from './Icons.jsx'

export default function Header({
  settings,
  activeSubjects,
  onOpenSettings,
  onOpenSubjectSelector,
  onOpenAccount,
  authUser,
  cloudStatus,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/85 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 py-2.5">
        <div className="flex items-center justify-between gap-3">
          
          {/* Logo & Platform Title */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              <IconGraduationCap className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold tracking-tight text-slate-100">
                  JAMB <span className="text-emerald-400">Prep AI</span>
                </span>
                <span className="hidden sm:inline-block text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 border border-slate-700">
                  2027 UTME
                </span>
              </div>
            </div>
          </div>

          {/* Right Action & Info Group */}
          <div className="flex items-center gap-2">
            {/* 4 Selected Subjects Badges */}
            <button
              type="button"
              onClick={onOpenSubjectSelector}
              title="Click to change your 4 subjects"
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition"
            >
              <div className="flex -space-x-1">
                {activeSubjects.map((s) => (
                  <span
                    key={s.id}
                    className={`h-4 w-4 rounded-full flex items-center justify-center text-[9px] font-black border border-slate-950 ${s.badge}`}
                  >
                    {s.short[0]}
                  </span>
                ))}
              </div>
              <span className="text-[11px] font-semibold text-slate-300">
                {activeSubjects.map((s) => s.short).join(' · ')}
              </span>
            </button>

            {/* Target Score Pill */}
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800 text-[11px] font-bold text-slate-300">
              <IconTarget className="w-3.5 h-3.5 text-emerald-400" />
              <span>{settings.targetScore}</span>
            </div>

            {/* Account & Sync Trigger */}
            <button
              type="button"
              onClick={onOpenAccount}
              aria-label="Account and cloud sync"
              title={authUser?.email || 'Account & cloud sync'}
              className="relative rounded-xl p-2 text-slate-400 hover:bg-slate-900 hover:text-slate-200 border border-transparent hover:border-slate-800 transition"
            >
              <IconUser className="w-4 h-4" />
              <span
                className={`absolute right-1 top-1 h-1.5 w-1.5 rounded-full ${
                  cloudStatus === 'synced'
                    ? 'bg-emerald-400'
                    : cloudStatus === 'syncing'
                      ? 'bg-sky-400 animate-pulse'
                      : cloudStatus === 'error'
                        ? 'bg-rose-400'
                        : 'bg-slate-600'
                }`}
              />
            </button>

            {/* Settings Trigger */}
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Settings"
              className="rounded-xl p-2 text-slate-400 hover:bg-slate-900 hover:text-slate-200 border border-transparent hover:border-slate-800 transition"
            >
              <IconSettings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
