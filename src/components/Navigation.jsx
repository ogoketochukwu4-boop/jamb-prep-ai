import React from 'react'
import {
  IconTarget,
  IconBookOpen,
  IconBrain,
  IconCalendar,
  IconGraduationCap,
  IconMonitor,
  IconAward,
} from './Icons.jsx'

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: IconTarget },
  { id: 'syllabus', label: 'Syllabus', icon: IconBookOpen },
  { id: 'analysis', label: 'AI Diagnostic', icon: IconBrain },
  { id: 'planner', label: 'Study Plan', icon: IconCalendar },
  { id: 'learning', label: 'Learn Topics', icon: IconGraduationCap },
  { id: 'cbt', label: 'CBT Mock', icon: IconMonitor },
  { id: 'analytics', label: 'Analytics', icon: IconAward },
]

export default function Navigation({ currentView, onViewChange }) {
  return (
    <>
      {/* Desktop / Tablet Navigation Bar */}
      <nav className="no-scrollbar hidden items-center gap-1 overflow-x-auto rounded-2xl border border-white/[0.06] bg-white/[0.025] p-1.5 md:flex">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = currentView === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onViewChange(item.id)}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-[13px] font-medium transition-colors ${
                isActive
                  ? 'bg-white/[0.09] font-semibold text-slate-100'
                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? 'text-[#b6d1c2]' : ''}`} />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Mobile Sticky Bottom Navigation Bar */}
      <nav className="safe-area-inset-bottom no-scrollbar fixed bottom-0 left-0 right-0 z-40 flex items-center gap-0.5 overflow-x-auto border-t border-white/[0.07] bg-[#0e1319]/95 px-2 py-1.5 backdrop-blur-lg md:hidden">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = currentView === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onViewChange(item.id)}
              className={`flex min-w-[62px] shrink-0 flex-col items-center justify-center rounded-xl px-2 py-1.5 transition-colors ${
                isActive ? 'text-[#cfe3d8]' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <div className={`rounded-lg p-1 ${isActive ? 'bg-[#a7c4b4]/12' : ''}`}>
                <Icon className="h-5 w-5" />
              </div>
              <span className={`mt-0.5 text-xs leading-tight ${isActive ? 'font-semibold' : ''}`}>
                {item.label}
              </span>
            </button>
          )
        })}
      </nav>
    </>
  )
}
