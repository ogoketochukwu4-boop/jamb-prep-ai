import { useState } from 'react'
import { ALL_JAMB_SUBJECTS, JAMB_CATEGORIES } from '../data/jambCatalogue.js'
import {
  IconTarget,
  IconGraduationCap,
  IconCheck,
  IconClock,
  IconFlame,
  IconChevronRight,
  IconChevronLeft,
} from '../components/Icons.jsx'

export default function OnboardingModal({ isOpen, onClose, onComplete, initialSettings }) {
  const [step, setStep] = useState(1)
  const [name, setName] = useState(initialSettings?.name || '')
  const [targetScore, setTargetScore] = useState(initialSettings?.targetScore || 320)
  const [targetCourse, setTargetCourse] = useState(initialSettings?.targetCourse || 'Computer Science')
  const [targetInstitution, setTargetInstitution] = useState(initialSettings?.targetInstitution || 'University of Lagos (UNILAG)')
  const [dailyHours, setDailyHours] = useState(initialSettings?.dailyStudyHours || 3)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSubjects, setSelectedSubjects] = useState(
    initialSettings?.selectedSubjectIds || ['english', 'maths', 'physics', 'chemistry']
  )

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

  const handleFinish = () => {
    if (selectedSubjects.length !== 4) return
    onComplete({
      name: name.trim() || 'Candidate',
      targetScore: Number(targetScore) || 300,
      targetCourse: targetCourse.trim() || 'General Course',
      targetInstitution: targetInstitution.trim() || 'Nigerian University',
      dailyStudyHours: Number(dailyHours) || 3,
      selectedSubjectIds: selectedSubjects,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-pop">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-white/[0.08] bg-[#151b22] overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4 bg-[#151b22]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 border border-[#a7c4b4]/25 text-emerald-300/90">
              <IconGraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                {step === 1 ? 'Step 1: Your UTME Aspirations' : 'Step 2: Choose Your 4 UTME Subjects'}
              </h2>
              <p className="text-xs text-slate-400">
                {step === 1 ? 'Personalize your target score, course & pace' : 'Select Use of English + 3 relevant elective subjects'}
              </p>
            </div>
          </div>
          <div className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/[0.06] text-slate-300 border border-white/[0.1]">
            Step {step} of 2
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {step === 1 ? (
            <div className="space-y-5">
              {/* Candidate Name */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Your Full Name or Preferred Nickname
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Chukwuebuka Adeleke"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0e1319] px-3.5 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:border-[#a7c4b4]/50 focus:outline-none focus:ring-1 focus:ring-[#a7c4b4]/30"
                />
              </div>

              {/* Target Score */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Target UTME Score (Out of 400)
                  </label>
                  <span className="text-sm font-bold text-emerald-300/90 bg-emerald-500/10 border border-[#a7c4b4]/25 px-2.5 py-0.5 rounded-lg">
                    {targetScore} / 400
                  </span>
                </div>
                <input
                  type="range"
                  min="200"
                  max="380"
                  step="5"
                  value={targetScore}
                  onChange={(e) => setTargetScore(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>200 (Cut-off)</span>
                  <span>280 (Competitive)</span>
                  <span>320+ (Elite Tier)</span>
                  <span>380 (National Best)</span>
                </div>
              </div>

              {/* Target Course & University */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Target Course / Major
                  </label>
                  <input
                    type="text"
                    value={targetCourse}
                    onChange={(e) => setTargetCourse(e.target.value)}
                    placeholder="e.g. Medicine, Computer Engineering, Law"
                    className="w-full rounded-xl border border-white/[0.1] bg-[#0e1319] px-3.5 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:border-[#a7c4b4]/50 focus:outline-none focus:ring-1 focus:ring-[#a7c4b4]/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Target Institution
                  </label>
                  <input
                    type="text"
                    value={targetInstitution}
                    onChange={(e) => setTargetInstitution(e.target.value)}
                    placeholder="e.g. UNILAG, UI, OAU, ABU, UNIBEN"
                    className="w-full rounded-xl border border-white/[0.1] bg-[#0e1319] px-3.5 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:border-[#a7c4b4]/50 focus:outline-none focus:ring-1 focus:ring-[#a7c4b4]/30"
                  />
                </div>
              </div>

              {/* Daily Study Commitment */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Daily Study Commitment (Hours per day)
                </label>
                <div className="grid grid-cols-4 gap-2.5">
                  {[2, 3, 4, 5].map((hours) => (
                    <button
                      key={hours}
                      type="button"
                      onClick={() => setDailyHours(hours)}
                      className={`flex flex-col items-center justify-center py-2.5 px-3 rounded-xl border text-xs font-semibold transition ${
                        dailyHours === hours
                          ? 'border-[#a7c4b4]/45 bg-[#a7c4b4]/10 text-emerald-300 ring-1 ring-[#a7c4b4]/30'
                          : 'border-white/[0.07] bg-[#0e1319] text-slate-400 hover:border-white/[0.1] hover:text-slate-200'
                      }`}
                    >
                      <span className="text-base font-bold">{hours}h</span>
                      <span className="text-xs text-slate-500">daily</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Selection Status Banner */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#0e1319] border border-white/[0.07]">
                <div>
                  <span className="text-xs text-slate-400">Selected Subjects: </span>
                  <span className="text-xs font-bold text-slate-200">
                    {selectedSubjects.length} of 4 chosen
                  </span>
                </div>
                <div className="flex gap-1.5">
                  {selectedSubjects.map((id) => {
                    const subj = ALL_JAMB_SUBJECTS.find((s) => s.id === id)
                    return (
                      <span
                        key={id}
                        className={`text-xs font-bold px-2 py-0.5 rounded ${
                          subj?.id === 'english'
                            ? 'bg-indigo-500/20 text-slate-300 border border-[#a7c4b4]/25'
                            : 'bg-emerald-500/20 text-emerald-300 border border-[#a7c4b4]/25'
                        }`}
                      >
                        {subj?.short || id}
                      </span>
                    )
                  })}
                  {Array.from({ length: 4 - selectedSubjects.length }).map((_, i) => (
                    <span
                      key={i}
                      className="text-xs font-medium px-2 py-0.5 rounded border border-dashed border-white/[0.1] text-slate-600"
                    >
                      Empty
                    </span>
                  ))}
                </div>
              </div>

              {/* Filters & Search */}
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search subject (e.g. Physics, Biology, Economics)..."
                  className="flex-1 rounded-xl border border-white/[0.1] bg-[#0e1319] px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:border-[#a7c4b4]/50 focus:outline-none"
                />
                <div className="flex gap-1 overflow-x-auto pb-1 sm:pb-0">
                  {JAMB_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`whitespace-nowrap px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
                        selectedCategory === cat.id
                          ? 'bg-white/[0.09] text-slate-100'
                          : 'bg-white/[0.04] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Subject Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[42vh] overflow-y-auto pr-1">
                {filteredSubjects.map((subj) => {
                  const isSelected = selectedSubjects.includes(subj.id)
                  const isCompulsory = subj.isCompulsory

                  return (
                    <button
                      key={subj.id}
                      type="button"
                      onClick={() => toggleSubject(subj.id)}
                      disabled={isCompulsory}
                      className={`text-left p-3 rounded-xl border transition relative flex items-start gap-3 ${
                        isSelected
                          ? `${subj.border} ${subj.bg} ring-1 ${subj.ring}`
                          : 'border-white/[0.07] bg-[#0e1319]/70 hover:border-white/[0.1] hover:bg-[#0e1319]'
                      } ${isCompulsory ? 'cursor-default opacity-95' : 'cursor-pointer'}`}
                    >
                      <div
                        className={`h-9 w-9 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                          isSelected ? `${subj.badge}` : 'bg-white/[0.06] text-slate-400'
                        }`}
                      >
                        {subj.short}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-xs font-bold text-slate-200 truncate">{subj.name}</h4>
                          {isCompulsory && (
                            <span className="text-xs uppercase tracking-wide px-1.5 py-0.2 rounded bg-indigo-500/30 text-slate-300 font-semibold">
                              Compulsory
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                          {subj.description}
                        </p>
                        <span className="text-xs text-slate-500 mt-1 block">
                          {subj.questionCount} Questions in UTME
                        </span>
                      </div>

                      <div className="shrink-0 pt-0.5">
                        {isSelected ? (
                          <div className="h-5 w-5 rounded-full bg-[#a7c4b4] flex items-center justify-center text-[#0f1a16]">
                            <IconCheck className="w-3.5 h-3.5 stroke-[3]" />
                          </div>
                        ) : (
                          <div className="h-5 w-5 rounded-full border border-white/[0.1]" />
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-white/[0.07] px-5 py-4 bg-[#151b22]">
          {step === 2 ? (
            <button
              type="button"
              onClick={() => setStep(1)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 bg-white/[0.06] transition"
            >
              <IconChevronLeft className="w-4 h-4" />
              Back
            </button>
          ) : (
            <div />
          )}

          {step === 1 ? (
            <button
              type="button"
              onClick={() => setStep(2)}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#a7c4b4] text-[#0f1a16] hover:bg-[#b6d1c2] transition"
            >
              Next: Select 4 Subjects
              <IconChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={selectedSubjects.length !== 4}
              onClick={handleFinish}
              className={`flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-xs font-bold transition ${
                selectedSubjects.length === 4
                  ? 'bg-[#a7c4b4] text-[#0f1a16] hover:bg-[#b6d1c2]'
                  : 'bg-white/[0.06] text-slate-500 cursor-not-allowed'
              }`}
            >
              Confirm 4 Subjects & Start
              <IconCheck className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>
    </div>
  )
}
