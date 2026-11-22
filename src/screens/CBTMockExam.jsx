import { useState, useEffect, useMemo, useRef } from 'react'
import { useStore } from '../state/useStore.jsx'
import { assembleMockExamQuestions } from '../data/questionBank.js'
import { SUBJECT_MAP } from '../data/jambCatalogue.js'
import {
  IconMonitor,
  IconClock,
  IconCheck,
  IconChevronRight,
  IconChevronLeft,
  IconAlertTriangle,
  IconAward,
  IconX,
} from '../components/Icons.jsx'

export default function CBTMockExam({ onNavigateToPlanner, onNavigateToLearning }) {
  const { activeSubjects, settings, recordMockExam } = useStore()

  // Exam phase: 'setup' | 'active' | 'results'
  const [examPhase, setExamPhase] = useState('setup')
  const [examMode, setExamMode] = useState('full') // 'full' | 'single'
  const [selectedSingleSubject, setSelectedSingleSubject] = useState(activeSubjects[0]?.id || 'english')
  const [durationMinutes, setDurationMinutes] = useState(120) // default 2 hours
  const [timeRemaining, setTimeRemaining] = useState(120 * 60)
  const [questions, setQuestions] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState({}) // { [qId]: 'A' | 'B' | 'C' | 'D' }
  const [flagged, setFlagged] = useState({}) // { [qId]: boolean }
  const [showSubmitModal, setShowSubmitModal] = useState(false)
  const [examResult, setExamResult] = useState(null)
  const [reviewTab, setReviewTab] = useState('all') // 'all' | 'incorrect'

  const timerRef = useRef(null)

  // Start exam
  const handleStartExam = () => {
    const targetSubjectIds =
      examMode === 'full' ? activeSubjects.map((s) => s.id) : [selectedSingleSubject]
    const assembled = assembleMockExamQuestions(targetSubjectIds)

    setQuestions(assembled)
    setCurrentIndex(0)
    setAnswers({})
    setFlagged({})
    setTimeRemaining(durationMinutes * 60)
    setExamPhase('active')
  }

  // Timer countdown
  useEffect(() => {
    if (examPhase === 'active') {
      timerRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current)
            handleSubmitExam(true) // Auto submit on timeout
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [examPhase])

  // Submit and grade exam
  const handleSubmitExam = (autoTimeout = false) => {
    if (timerRef.current) clearInterval(timerRef.current)
    setShowSubmitModal(false)

    let totalCorrect = 0
    let totalIncorrect = 0
    let totalUnanswered = 0

    const subjectBreakdown = {}
    activeSubjects.forEach((s) => {
      subjectBreakdown[s.id] = { total: 0, correct: 0, score: 0 }
    })

    questions.forEach((q) => {
      const sId = q.subjectId
      if (!subjectBreakdown[sId]) {
        subjectBreakdown[sId] = { total: 0, correct: 0, score: 0 }
      }
      subjectBreakdown[sId].total += 1

      const studentAns = answers[q.id]
      if (!studentAns) {
        totalUnanswered += 1
      } else if (studentAns === q.correctOption) {
        totalCorrect += 1
        subjectBreakdown[sId].correct += 1
      } else {
        totalIncorrect += 1
      }
    })

    // Compute scaled scores (out of 100 for each subject, total 400 for 4 subjects)
    let totalScaledScore = 0
    Object.values(subjectBreakdown).forEach((sb) => {
      if (sb.total > 0) {
        sb.score = Math.round((sb.correct / sb.total) * 100)
        totalScaledScore += sb.score
      }
    })

    const finalResult = {
      id: `mock-${Date.now()}`,
      examMode,
      totalQuestions: questions.length,
      totalCorrect,
      totalIncorrect,
      totalUnanswered,
      totalScore: totalScaledScore,
      maxScore: examMode === 'full' ? 400 : 100,
      subjectBreakdown,
      timeSpentSeconds: durationMinutes * 60 - timeRemaining,
      autoTimeout,
      submittedAt: new Date().toISOString(),
    }

    setExamResult(finalResult)
    recordMockExam(finalResult)
    setExamPhase('results')
  }

  // Current question data
  const currentQuestion = questions[currentIndex]
  const currentSubjectObj = currentQuestion ? SUBJECT_MAP[currentQuestion.subjectId] : null

  // Format time remaining mm:ss or hh:mm:ss
  const formatTime = (secs) => {
    const h = Math.floor(secs / 3600)
    const m = Math.floor((secs % 3600) / 60)
    const s = secs % 60
    if (h > 0) {
      return `${h}:${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`
    }
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`
  }

  // Answer selection
  const selectOption = (opt) => {
    if (!currentQuestion) return
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: opt,
    }))
  }

  const toggleFlag = () => {
    if (!currentQuestion) return
    setFlagged((prev) => ({
      ...prev,
      [currentQuestion.id]: !prev[currentQuestion.id],
    }))
  }

  return (
    <div className="space-y-6 pb-16 animate-pop">
      {/* ── PHASE 1: SETUP SCREEN ──────────────────────────────── */}
      {examPhase === 'setup' && (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-400 text-xs font-bold">
              <IconMonitor className="w-3.5 h-3.5" />
              Realistic UTME CBT Simulation
            </div>
            <h1 className="text-2xl font-black text-slate-100 tracking-tight">
              Computer-Based Testing Engine
            </h1>
            <p className="text-xs text-slate-400">
              Simulate actual JAMB UTME examination conditions with official 4-subject navigation.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/80 space-y-6 shadow-xl">
            {/* Exam Mode Choice */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Choose Simulation Format
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setExamMode('full')}
                  className={`p-4 rounded-xl border text-left transition ${
                    examMode === 'full'
                      ? 'border-emerald-500 bg-emerald-500/15 ring-1 ring-emerald-500'
                      : 'border-slate-800 bg-slate-950 hover:border-slate-700'
                  }`}
                >
                  <h4 className="text-xs font-bold text-slate-200">Full 4-Subject UTME Mock</h4>
                  <p className="text-[11px] text-slate-400 mt-1">
                    All 4 active subjects (English + 3 choices) simulated in one sitting.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setExamMode('single')}
                  className={`p-4 rounded-xl border text-left transition ${
                    examMode === 'single'
                      ? 'border-emerald-500 bg-emerald-500/15 ring-1 ring-emerald-500'
                      : 'border-slate-800 bg-slate-950 hover:border-slate-700'
                  }`}
                >
                  <h4 className="text-xs font-bold text-slate-200">Single Subject Drill</h4>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Focused intensive testing on one specific subject.
                  </p>
                </button>
              </div>
            </div>

            {/* If Single Subject, pick which subject */}
            {examMode === 'single' && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Select Subject to Test
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {activeSubjects.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedSingleSubject(s.id)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                        selectedSingleSubject === s.id
                          ? 'border-sky-500 bg-sky-500/20 text-sky-300'
                          : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {s.short}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Exam Duration */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Examination Timer Duration
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { label: '30 mins (Sprint)', val: 30 },
                  { label: '60 mins (Standard)', val: 60 },
                  { label: '120 mins (Full UTME)', val: 120 },
                ].map((dur) => (
                  <button
                    key={dur.val}
                    type="button"
                    onClick={() => setDurationMinutes(dur.val)}
                    className={`p-3 rounded-xl border text-center text-xs font-bold transition ${
                      durationMinutes === dur.val
                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                        : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {dur.label}
                  </button>
                ))}
              </div>
            </div>

            {/* UTME Instructions */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs text-slate-400">
              <h4 className="font-bold text-slate-300">UTME CBT System Rules:</h4>
              <ul className="space-y-1 list-disc list-inside text-[11px] leading-relaxed">
                <li>Use options A, B, C, D to answer questions.</li>
                <li>You can flag difficult questions to review before submitting.</li>
                <li>The exam will automatically submit when the countdown expires.</li>
                <li>Ensure a steady mobile connection or use offline mode.</li>
              </ul>
            </div>

            <button
              type="button"
              onClick={handleStartExam}
              className="w-full py-3.5 rounded-xl text-sm font-extrabold bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20 transition flex items-center justify-center gap-2"
            >
              <IconMonitor className="w-5 h-5" />
              <span>Launch Computer-Based Test</span>
            </button>
          </div>
        </div>
      )}

      {/* ── PHASE 2: LIVE ACTIVE CBT EXAMINATION ─────────────────── */}
      {examPhase === 'active' && currentQuestion && (
        <div className="space-y-4">
          {/* Top Live Bar: Subject Tabs, Timer & Submit */}
          <div className="p-3 sm:p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3 shadow-lg">
            {/* Subject Selector Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {activeSubjects.map((s) => {
                const isCurrent = currentQuestion.subjectId === s.id
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      const firstIndexOfSubj = questions.findIndex((q) => q.subjectId === s.id)
                      if (firstIndexOfSubj !== -1) setCurrentIndex(firstIndexOfSubj)
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                      isCurrent
                        ? `${s.badge} border ${s.border}`
                        : 'bg-slate-950 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span>{s.short}</span>
                  </button>
                )
              })}
            </div>

            {/* Countdown Timer */}
            <div
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-mono text-sm font-black border ${
                timeRemaining < 300
                  ? 'bg-rose-500/20 border-rose-500 text-rose-300 animate-pulse'
                  : 'bg-slate-950 border-slate-800 text-emerald-400'
              }`}
            >
              <IconClock className="w-4 h-4" />
              <span>{formatTime(timeRemaining)}</span>
            </div>

            {/* End / Submit Button */}
            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="px-4 py-1.5 rounded-xl text-xs font-bold bg-rose-500 text-white hover:bg-rose-600 transition"
            >
              Submit Exam
            </button>
          </div>

          {/* Main Question & Palette Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            {/* Question Workspace (3 cols) */}
            <div className="lg:col-span-3 rounded-2xl border border-slate-800 bg-slate-900/90 p-5 sm:p-6 space-y-6 flex flex-col justify-between min-h-[420px]">
              <div className="space-y-4">
                {/* Question Meta */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200">
                      Question {currentIndex + 1} of {questions.length}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${currentSubjectObj?.badge}`}>
                      {currentSubjectObj?.name}
                    </span>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      currentQuestion.sourceType === 'official_past_question'
                        ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {currentQuestion.sourceType === 'official_past_question'
                      ? `JAMB ${currentQuestion.examYear} Past Question`
                      : 'AI High-Yield Drill'}
                  </span>
                </div>

                {/* Question Text */}
                <h3 className="text-base sm:text-lg font-bold text-slate-100 leading-relaxed pt-2">
                  {currentQuestion.question}
                </h3>

                {/* 4 Options (A, B, C, D) */}
                <div className="space-y-2.5 pt-2">
                  {[
                    { key: 'A', text: currentQuestion.optionA },
                    { key: 'B', text: currentQuestion.optionB },
                    { key: 'C', text: currentQuestion.optionC },
                    { key: 'D', text: currentQuestion.optionD },
                  ].map((opt) => {
                    const isSelected = answers[currentQuestion.id] === opt.key

                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => selectOption(opt.key)}
                        className={`w-full p-3.5 sm:p-4 rounded-xl border text-left text-xs sm:text-sm font-medium transition flex items-center gap-3.5 ${
                          isSelected
                            ? 'border-emerald-500 bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-500 font-bold'
                            : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700 hover:bg-slate-900'
                        }`}
                      >
                        <span
                          className={`h-7 w-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                            isSelected
                              ? 'bg-emerald-500 text-slate-950'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {opt.key}
                        </span>
                        <span className="flex-1 leading-snug">{opt.text}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Bottom Nav Controls */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 hover:bg-slate-700 disabled:opacity-30 transition flex items-center gap-1.5"
                >
                  <IconChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <button
                  type="button"
                  onClick={toggleFlag}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                    flagged[currentQuestion.id]
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {flagged[currentQuestion.id] ? '★ Flagged' : '☆ Mark for Review'}
                </button>

                <button
                  type="button"
                  disabled={currentIndex === questions.length - 1}
                  onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 disabled:opacity-30 transition flex items-center gap-1.5"
                >
                  <span>Next</span>
                  <IconChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Question Number Palette (1 col) */}
            <div className="lg:col-span-1 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Question Palette
                </h4>
                <span className="text-[10px] text-slate-500">
                  {Object.keys(answers).length}/{questions.length} answered
                </span>
              </div>

              {/* Grid of question buttons */}
              <div className="grid grid-cols-5 gap-1.5 max-h-[340px] overflow-y-auto pr-1">
                {questions.map((q, idx) => {
                  const isAnswered = Boolean(answers[q.id])
                  const isFlag = Boolean(flagged[q.id])
                  const isCurrent = idx === currentIndex

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`h-8 rounded-lg text-xs font-bold transition flex items-center justify-center ${
                        isCurrent
                          ? 'ring-2 ring-emerald-400 ring-offset-2 ring-offset-slate-900'
                          : ''
                      } ${
                        isFlag
                          ? 'bg-amber-500 text-slate-950'
                          : isAnswered
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-950 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  )
                })}
              </div>

              {/* Legend */}
              <div className="grid grid-cols-2 gap-1 text-[10px] text-slate-400 pt-2 border-t border-slate-800">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded bg-emerald-600" />
                  <span>Answered</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded bg-amber-500" />
                  <span>Flagged</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded bg-slate-950 border border-slate-700" />
                  <span>Unanswered</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded border border-emerald-400" />
                  <span>Current</span>
                </div>
              </div>
            </div>
          </div>

          {/* Submission Confirmation Modal */}
          {showSubmitModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-pop">
              <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-2xl">
                <h3 className="text-base font-bold text-slate-100">Submit Your CBT Examination?</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  You have answered{' '}
                  <span className="text-emerald-400 font-bold">{Object.keys(answers).length}</span> of{' '}
                  <span className="font-bold">{questions.length}</span> questions.
                  {questions.length - Object.keys(answers).length > 0 && (
                    <span className="block text-amber-400 font-semibold mt-1">
                      ⚠️ You still have {questions.length - Object.keys(answers).length} unanswered questions.
                    </span>
                  )}
                </p>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowSubmitModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:text-slate-100"
                  >
                    Return to Test
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSubmitExam(false)}
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                  >
                    Confirm Submission
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── PHASE 3: RESULTS & DIAGNOSTIC REVIEW DASHBOARD ───────── */}
      {examPhase === 'results' && examResult && (
        <div className="space-y-6">
          {/* Top Score Banner */}
          <div className="p-6 md:p-8 rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900/90 to-slate-950 space-y-4 shadow-2xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Examination Result
                </span>
                <h2 className="text-2xl md:text-3xl font-black text-slate-100 mt-1">
                  CBT Performance Report
                </h2>
                <p className="text-xs text-slate-400">
                  Completed in {Math.round(examResult.timeSpentSeconds / 60)} minutes ·{' '}
                  {examResult.autoTimeout ? 'Time Expired' : 'Submitted Manually'}
                </p>
              </div>

              {/* Total Score Meter */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center shrink-0">
                <span className="text-xs font-bold text-slate-400 block">Total UTME Score</span>
                <span className="text-3xl font-black text-emerald-400">
                  {examResult.totalScore}{' '}
                  <span className="text-sm font-medium text-slate-500">/ {examResult.maxScore}</span>
                </span>
              </div>
            </div>

            {/* Quick Metrics (Correct, Incorrect, Unanswered) */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center">
                <span className="block text-xl font-black text-emerald-400">{examResult.totalCorrect}</span>
                <span className="text-[10px] text-slate-400">Correct Answers</span>
              </div>
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-center">
                <span className="block text-xl font-black text-rose-400">{examResult.totalIncorrect}</span>
                <span className="text-[10px] text-slate-400">Incorrect Answers</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-800 text-center">
                <span className="block text-xl font-black text-slate-300">{examResult.totalUnanswered}</span>
                <span className="text-[10px] text-slate-400">Unanswered</span>
              </div>
            </div>
          </div>

          {/* Subject Breakdown Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Object.entries(examResult.subjectBreakdown).map(([sId, sb]) => {
              const subj = SUBJECT_MAP[sId]
              return (
                <div key={sId} className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-1">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${subj?.badge}`}>
                    {subj?.short || sId}
                  </span>
                  <div className="text-xl font-black text-slate-100 pt-1">
                    {sb.score} <span className="text-xs font-normal text-slate-500">/ 100</span>
                  </div>
                  <span className="text-[10px] text-slate-400 block">
                    {sb.correct} of {sb.total} correct
                  </span>
                </div>
              )
            })}
          </div>

          {/* Question by Question Review */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-slate-100">Detailed Question Solutions & Answers</h3>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setReviewTab('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    reviewTab === 'all' ? 'bg-slate-800 text-slate-100' : 'text-slate-400'
                  }`}
                >
                  All Questions ({questions.length})
                </button>
                <button
                  type="button"
                  onClick={() => setReviewTab('incorrect')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    reviewTab === 'incorrect' ? 'bg-rose-500/20 text-rose-300' : 'text-slate-400'
                  }`}
                >
                  Incorrect Only ({examResult.totalIncorrect})
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {questions
                .filter((q) => {
                  if (reviewTab === 'incorrect') {
                    return answers[q.id] !== q.correctOption
                  }
                  return true
                })
                .map((q, idx) => {
                  const userAns = answers[q.id]
                  const isCorrect = userAns === q.correctOption

                  return (
                    <div
                      key={q.id}
                      className={`p-4 rounded-xl border space-y-2.5 ${
                        isCorrect
                          ? 'border-emerald-500/30 bg-emerald-500/5'
                          : 'border-rose-500/30 bg-rose-500/5'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-slate-300">Question #{idx + 1}</span>
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded ${
                            isCorrect ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                          }`}
                        >
                          {isCorrect ? 'Correct ✓' : userAns ? `Your Choice: ${userAns} (Wrong)` : 'Unanswered'}
                        </span>
                      </div>

                      <p className="text-xs font-bold text-slate-200">{q.question}</p>

                      <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                        <p className="font-bold text-emerald-400">
                          Correct Option: {q.correctOption}
                        </p>
                        <p className="text-slate-300 leading-relaxed">{q.explanation}</p>
                      </div>
                    </div>
                  )
                })}
            </div>
          </div>

          {/* Retake Button */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setExamPhase('setup')}
              className="px-6 py-3 rounded-xl text-xs font-bold bg-slate-800 text-slate-200 hover:bg-slate-700 transition"
            >
              Take Another Practice Simulation
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
