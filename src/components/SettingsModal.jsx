import { useState } from 'react'
import Modal from './Modal.jsx'
import { IconX, IconAlertTriangle, IconSettings } from './Icons.jsx'

export default function SettingsModal({
  open,
  onClose,
  settings,
  updateSettings,
  onOpenSubjectSelector,
  onResetAssessments,
  onWipeEverything,
}) {
  const [name, setName] = useState(settings.name || '')
  const [targetScore, setTargetScore] = useState(settings.targetScore || 320)
  const [targetCourse, setTargetCourse] = useState(settings.targetCourse || '')
  const [targetInstitution, setTargetInstitution] = useState(settings.targetInstitution || '')
  const [examDate, setExamDate] = useState(settings.examDate || '2027-03-15')
  const [dailyHours, setDailyHours] = useState(settings.dailyStudyHours || 3)
  const [confirmReset, setConfirmReset] = useState(false)

  const save = () => {
    updateSettings({
      name: name.trim() || 'Candidate',
      targetScore: Number(targetScore) || 300,
      targetCourse: targetCourse.trim() || 'Computer Science',
      targetInstitution: targetInstitution.trim() || 'University of Lagos (UNILAG)',
      examDate,
      dailyStudyHours: Number(dailyHours) || 3,
    })
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Candidate Profile & Settings" subtitle="Preferences, targets & data">
      <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
        {/* Candidate Name */}
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
            Candidate Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        {/* Target Score & Hours */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Target Score (out of 400)
            </label>
            <input
              type="number"
              min="180"
              max="400"
              value={targetScore}
              onChange={(e) => setTargetScore(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Daily Study Hours
            </label>
            <input
              type="number"
              min="1"
              max="12"
              value={dailyHours}
              onChange={(e) => setDailyHours(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Target Course & University */}
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
            Target Course
          </label>
          <input
            type="text"
            value={targetCourse}
            onChange={(e) => setTargetCourse(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
            Target Institution
          </label>
          <input
            type="text"
            value={targetInstitution}
            onChange={(e) => setTargetInstitution(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        {/* UTME Exam Date */}
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
            UTME Exam Date
          </label>
          <input
            type="date"
            value={examDate}
            onChange={(e) => setExamDate(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
          />
          <p className="mt-1 text-[10px] text-slate-500">
            Provisional JAMB date: March 15, 2027.
          </p>
        </div>

        {/* Subject Selection Trigger */}
        <div className="pt-2 border-t border-slate-800">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Selected 4 UTME Subjects
          </label>
          <button
            type="button"
            onClick={() => {
              onClose()
              onOpenSubjectSelector()
            }}
            className="w-full py-2.5 px-3 rounded-xl border border-slate-700 bg-slate-950 hover:bg-slate-800/80 text-xs font-semibold text-slate-200 flex items-center justify-between transition"
          >
            <span>Change Your 4 Selected Subjects</span>
            <span className="text-emerald-400 font-bold">Edit →</span>
          </button>
        </div>

        {/* Data Reset */}
        <div className="pt-3 border-t border-slate-800 space-y-2">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Data Management
          </label>
          <button
            type="button"
            onClick={() => {
              if (!confirmReset) {
                setConfirmReset(true)
                setTimeout(() => setConfirmReset(false), 4000)
                return
              }
              onResetAssessments()
              setConfirmReset(false)
              onClose()
            }}
            className={`w-full rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
              confirmReset
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            {confirmReset ? 'Tap again to reset all topic assessments' : 'Reset all topic assessment marks'}
          </button>

          <button
            type="button"
            onClick={() => {
              if (window.confirm('Are you sure you want to delete all data and reset onboarding?')) {
                onWipeEverything()
                onClose()
              }
            }}
            className="w-full rounded-xl bg-slate-950 px-3 py-2 text-left text-xs font-semibold text-rose-400 hover:bg-rose-500/10 border border-slate-800 transition"
          >
            Wipe all local storage data
          </button>
        </div>
      </div>

      <div className="mt-5 flex justify-end gap-2 border-t border-slate-800 pt-3">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200 bg-slate-800"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={save}
          className="rounded-xl bg-emerald-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition"
        >
          Save Changes
        </button>
      </div>
    </Modal>
  )
}
