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
      <nav className="hidden md:flex items-center gap-1 bg-slate-900/90 border border-slate-800 p-1.5 rounded-2xl shadow-lg backdrop-blur-md">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = currentView === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onViewChange(item.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-emerald-500 text-slate-950 font-bold shadow-sm shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Mobile Sticky Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 border-t border-slate-800/90 backdrop-blur-lg px-2 py-1.5 flex items-center justify-around shadow-2xl safe-area-inset-bottom">
        {NAV_ITEMS.slice(0, 5).map((item) => {
          const Icon = item.icon
          const isActive = currentView === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onViewChange(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition min-w-[58px] ${
                isActive
                  ? 'text-emerald-400 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className={`p-1 rounded-lg ${isActive ? 'bg-emerald-500/15' : ''}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[10px] mt-0.5 tracking-tight">{item.label}</span>
            </button>
          )
        })}

        {/* More Tab / CBT shortcut */}
        <button
          type="button"
          onClick={() => onViewChange('cbt')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition min-w-[58px] ${
            currentView === 'cbt'
              ? 'text-emerald-400 font-bold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className={`p-1 rounded-lg ${currentView === 'cbt' ? 'bg-emerald-500/15' : ''}`}>
            <IconMonitor className="w-5 h-5" />
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight">CBT</span>
        </button>
      </nav>
    </>
  )
}
