import { useState } from 'react'
import { ALL_JAMB_SUBJECTS, JAMB_CATEGORIES } from '../data/jambCatalogue.js'
import { IconCheck, IconX, IconAlertTriangle } from '../components/Icons.jsx'

export default function SubjectSelectorModal({ isOpen, onClose, currentSubjectIds, onSave }) {
  const [selectedSubjects, setSelectedSubjects] = useState(currentSubjectIds || ['english', 'maths', 'physics', 'chemistry'])
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  if (!isOpen) return null

  const toggleSubject = (subjectId) => {
    if (subjectId === 'english') return // compulsory!
    if (selectedSubjects.includes(subjectId)) {
      setSelectedSubjects(selectedSubjects.filter((id) => id !== subjectId))
    } else {
      if (selectedSubjects.length >= 4) return
      setSelectedSubjects([...selectedSubjects, subjectId])
    }
  }

  const filteredSubjects = ALL_JAMB_SUBJECTS.filter((s) => {
    const matchesCategory = selectedCategory === 'all' || s.category === selectedCategory
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.short.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const handleSave = () => {
    if (selectedSubjects.length !== 4) return
    onSave(selectedSubjects)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-pop">
      <div className="w-full max-w-xl max-h-[88vh] flex flex-col rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div>
            <h3 className="text-base font-bold text-slate-100">Select Your 4 UTME Subjects</h3>
            <p className="text-xs text-slate-400">Choose Use of English + 3 required elective subjects</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
          >
            <IconX className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Status banner */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-xs font-semibold text-slate-300">
              Selected: <span className="text-emerald-400">{selectedSubjects.length}/4</span>
            </span>
            <div className="flex gap-1.5">
              {selectedSubjects.map((id) => {
                const s = ALL_JAMB_SUBJECTS.find((sub) => sub.id === id)
                return (
                  <span
                    key={id}
                    className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                  >
                    {s?.short || id}
                  </span>
                )
              })}
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs">
            <IconAlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Changing your subjects will adjust your syllabus checklist, diagnostic metrics, and study planner to your newly selected subjects.</span>
          </div>

          {/* Search & categories */}
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search subject..."
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
            />
            <div className="flex gap-1 overflow-x-auto pb-1 sm:pb-0">
              {JAMB_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`whitespace-nowrap px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
                    selectedCategory === cat.id
                      ? 'bg-slate-700 text-slate-100'
                      : 'bg-slate-800/60 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Subject items */}
          <div className="space-y-2 max-h-[36vh] overflow-y-auto pr-1">
            {filteredSubjects.map((subj) => {
              const isSelected = selectedSubjects.includes(subj.id)
              const isCompulsory = subj.isCompulsory

              return (
                <button
                  key={subj.id}
                  type="button"
                  onClick={() => toggleSubject(subj.id)}
                  disabled={isCompulsory}
                  className={`w-full text-left p-2.5 rounded-xl border transition flex items-center justify-between ${
                    isSelected
                      ? `${subj.border} ${subj.bg} ring-1 ${subj.ring}`
                      : 'border-slate-800 bg-slate-950/70 hover:border-slate-700 hover:bg-slate-950'
                  } ${isCompulsory ? 'cursor-default opacity-90' : 'cursor-pointer'}`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                        isSelected ? subj.badge : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {subj.short}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-200">{subj.name}</span>
                        {isCompulsory && (
                          <span className="text-[9px] uppercase px-1.5 py-0.2 rounded bg-indigo-500/30 text-indigo-300 font-semibold">
                            Compulsory
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400">{subj.description}</span>
                    </div>
                  </div>

                  <div className="shrink-0 pl-2">
                    {isSelected ? (
                      <div className="h-5 w-5 rounded-full bg-emerald-500 flex items-center justify-center text-slate-950">
                        <IconCheck className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    ) : (
                      <div className="h-5 w-5 rounded-full border border-slate-700" />
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-800 px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={selectedSubjects.length !== 4}
            onClick={handleSave}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition ${
              selectedSubjects.length === 4
                ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            Update 4 Subjects
          </button>
        </div>
      </div>
    </div>
  )
}
