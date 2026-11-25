import React from 'react'
import {
  IconTarget,
  IconBookOpen,
  IconMonitor,
  IconCalendar,
  IconAward,
} from './Icons.jsx'

export const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: IconTarget, defaultView: 'dashboard' },
  { id: 'learn', label: 'Learn', icon: IconBookOpen, defaultView: 'syllabus' },
  { id: 'practice', label: 'Practice', icon: IconMonitor, defaultView: 'practice' },
  { id: 'plan', label: 'Plan', icon: IconCalendar, defaultView: 'planner' },
  { id: 'progress', label: 'Progress', icon: IconAward, defaultView: 'analytics' },
]

export const SECTION_TABS = {
  home: [],
  learn: [
    { id: 'syllabus', label: 'Syllabus' },
    { id: 'learning', label: 'Lessons' },
  ],
  practice: [
    { id: 'practice', label: 'Practice' },
    { id: 'cbt', label: 'CBT mock' },
  ],
  plan: [],
  progress: [
    { id: 'analytics', label: 'Analytics' },
    { id: 'analysis', label: 'AI diagnosis' },
  ],
}

export function sectionForView(view) {
  if (view === 'dashboard') return 'home'
  if (view === 'syllabus' || view === 'learning') return 'learn'
  if (view === 'practice' || view === 'cbt') return 'practice'
  if (view === 'planner') return 'plan'
  if (view === 'analytics' || view === 'analysis') return 'progress'
  return 'home'
}

export default function Navigation({ currentView, onViewChange }) {
  const activeSection = sectionForView(currentView)
  const tabs = SECTION_TABS[activeSection] || []

  return (
    <>
      {/* Desktop / tablet: five quiet destinations */}
      <nav
        aria-label="Primary"
        className="no-scrollbar hidden items-center gap-1 overflow-x-auto rounded-2xl border border-white/[0.06] bg-white/[0.022] p-1.5 md:flex"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = activeSection === item.id
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onViewChange(item.defaultView)}
              className={`flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-medium transition-colors ${
                isActive
                  ? 'bg-white/[0.08] font-semibold text-slate-100'
                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? 'text-[#b6d1c2]' : ''}`} />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Section sub-navigation */}
      {tabs.length > 1 && (
        <div
          aria-label="Section"
          className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-xl border border-white/[0.06] bg-white/[0.018] p-1"
        >
          {tabs.map((tab) => {
            const isActive = currentView === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onViewChange(tab.id)}
                className={`min-h-9 shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-white/[0.07] text-slate-100'
                    : 'text-slate-500 hover:bg-white/[0.035] hover:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      )}

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Primary"
        className="safe-area-inset-bottom fixed bottom-0 left-0 right-0 z-40 flex items-stretch justify-around border-t border-white/[0.07] bg-[#0e1319]/95 px-1 py-1 backdrop-blur-lg md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = activeSection === item.id
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onViewChange(item.defaultView)}
              className={`flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center rounded-xl px-1 py-1 transition-colors ${
                isActive ? 'text-[#cfe3d8]' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <span className={`rounded-lg p-1 ${isActive ? 'bg-[#a7c4b4]/12' : ''}`}>
                <Icon className="h-5 w-5" />
              </span>
              <span
                className={`mt-0.5 text-[11px] leading-tight ${
                  isActive ? 'font-semibold' : ''
                }`}
              >
                {item.label}
              </span>
            </button>
          )
        })}
      </nav>
    </>
  )
}
