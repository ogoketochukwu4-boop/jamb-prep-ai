import React from 'react'
import {
  IconSettings,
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
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#0e1319]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6 lg:px-8">
        {/* Logo & Platform Title */}
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#a7c4b4]/25 bg-[#a7c4b4]/10 text-[#b6d1c2]">
            <IconGraduationCap className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-base font-semibold tracking-tight text-slate-100">
                JAMB <span className="text-[#b6d1c2]">Prep AI</span>
              </span>
              <span className="hidden rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-xs font-medium text-slate-400 sm:inline-block">
                2027 UTME
              </span>
            </div>
          </div>
        </div>

        {/* Right Action & Info Group */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* 4 Selected Subjects Badges */}
          <button
            type="button"
            onClick={onOpenSubjectSelector}
            title="Click to change your 4 subjects"
            className="hidden items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 py-1.5 transition hover:border-white/20 hover:bg-white/[0.06] sm:flex"
          >
            <div className="flex -space-x-1">
              {activeSubjects.map((s) => (
                <span
                  key={s.id}
                  className={`flex h-5 w-5 items-center justify-center rounded-full border border-[#0e1319] text-xs font-bold ${s.badge}`}
                >
                  {s.short[0]}
                </span>
              ))}
            </div>
            <span className="text-xs font-medium text-slate-300">
              {activeSubjects.map((s) => s.short).join(' · ')}
            </span>
          </button>

          {/* Target Score Pill */}
          <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs font-semibold text-slate-300 sm:px-3">
            <IconTarget className="h-3.5 w-3.5 text-[#a7c4b4]" />
            <span>{settings.targetScore}</span>
          </div>

          {/* Account & Sync Trigger */}
          <button
            type="button"
            onClick={onOpenAccount}
            aria-label="Account and cloud sync"
            title={authUser?.email || 'Account & cloud sync'}
            className="relative rounded-xl border border-transparent p-2.5 text-slate-400 transition hover:border-white/10 hover:bg-white/[0.05] hover:text-slate-200"
          >
            <IconUser className="h-4.5 w-4.5" />
            <span
              className={`absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full ring-2 ring-[#0e1319] ${
                cloudStatus === 'synced'
                  ? 'bg-[#a7c4b4]'
                  : cloudStatus === 'syncing'
                    ? 'animate-pulse bg-slate-300'
                    : cloudStatus === 'error'
                      ? 'bg-rose-300'
                      : 'bg-slate-600'
              }`}
            />
          </button>

          {/* Settings Trigger */}
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Settings"
            className="rounded-xl border border-transparent p-2.5 text-slate-400 transition hover:border-white/10 hover:bg-white/[0.05] hover:text-slate-200"
          >
            <IconSettings className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>
    </header>
  )
}
