import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '../state/useStore.jsx'
import { QUESTION_BANK } from '../data/questionBank.js'
import { SUBJECT_MAP } from '../data/jambCatalogue.js'
import {
  DRILL_DURATIONS,
  DRILL_QUESTION_COUNTS,
  UTME_FULL_MOCK,
  examCoverage,
  filterQuestions,
  quotaForSubject,
} from '../data/examSpecs.js'
import {
  IconAlertTriangle,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconClock,
  IconMonitor,
  IconTarget,
  IconX,
} from '../components/Icons.jsx'

const OPTION_KEYS = ['A', 'B', 'C', 'D']

function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function formatTime(totalSeconds) {
  const hours = Math.floor(Math.max(0, totalSeconds) / 3600)
  const minutes = Math.floor((Math.max(0, totalSeconds) % 3600) / 60)
  const seconds = Math.max(0, totalSeconds) % 60
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  }
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

export default function CBTMockExam({ onNavigateToPlanner, onNavigateToLearning, onOpenPractice }) {
  const { activeSubjects, settings, recordMockExam, recordAttempts } = useStore()

  const [phase, setPhase] = useState('setup') // setup | active | results
  const [mode, setMode] = useState('full')
  const [singleSubjectId, setSingleSubjectId] = useState(activeSubjects[0]?.id || 'english')
  const [drillMinutes, setDrillMinutes] = useState(15)
  const [questions, setQuestions] = useState([])
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [flagged, setFlagged] = useState({})
  const [timeLeft, setTimeLeft] = useState(0)
  const [durationSeconds, setDurationSeconds] = useState(UTME_FULL_MOCK.durationMinutes * 60)
  const [showSubmit, setShowSubmit] = useState(false)
  const [result, setResult] = useState(null)
  const [reviewTab, setReviewTab] = useState('all')
  const [setupError, setSetupError] = useState(null)

  const answersRef = useRef({})
  const questionsRef = useRef([])
  const finishRef = useRef(() => {})
  const submittedRef = useRef(false)
  const startedAtRef = useRef(0)

  const subjectIds = activeSubjects.map((subject) => subject.id)

  const fullCoverage = useMemo(
    () => examCoverage(UTME_FULL_MOCK, subjectIds, QUESTION_BANK),
    [subjectIds],
  )

  const singlePool = useMemo(
    () => filterQuestions(QUESTION_BANK, { subjectIds: [singleSubjectId] }),
    [singleSubjectId],
  )

  useEffect(() => {
    answersRef.current = answers
  }, [answers])
  useEffect(() => {
    questionsRef.current = questions
  }, [questions])

  const finishExam = (autoTimeout = false) => {
    if (submittedRef.current) return
    if (!questionsRef.current.length) return
    submittedRef.current = true
    setShowSubmit(false)

    const finalAnswers = answersRef.current
    let correct = 0
    let incorrect = 0
    let unanswered = 0
    const bySubject = {}

    for (const question of questionsRef.current) {
      const subject = question.subjectId
      if (!bySubject[subject]) bySubject[subject] = { total: 0, correct: 0, score: 0 }
      bySubject[subject].total += 1
      const choice = finalAnswers[question.id]
      if (!choice) {
        unanswered += 1
      } else if (choice === question.correctOption) {
        correct += 1
        bySubject[subject].correct += 1
      } else {
        incorrect += 1
      }
    }

    let totalScore = 0
    for (const entry of Object.values(bySubject)) {
      entry.score = entry.total ? Math.round((entry.correct / entry.total) * 100) : 0
      totalScore += entry.score
    }

    const final = {
      id: `mock-${Date.now()}`,
      examMode: mode,
      totalQuestions: questionsRef.current.length,
      totalCorrect: correct,
      totalIncorrect: incorrect,
      totalUnanswered: unanswered,
      totalScore: mode === 'full' ? totalScore : bySubject[singleSubjectId]?.score || 0,
      maxScore: mode === 'full' ? 400 : 100,
      subjectBreakdown: bySubject,
      timeSpentSeconds: Math.max(
        0,
        Math.round((Date.now() - startedAtRef.current) / 1000),
      ),
      autoTimeout,
      submittedAt: new Date().toISOString(),
    }

    setResult(final)
    recordMockExam(final)
    recordAttempts(
      questionsRef.current.map((question) => {
        const choice = finalAnswers[question.id]
        return {
          id: `cbt-${final.id}-${question.id}`,
          topicId: question.topicId,
          subjectId: question.subjectId,
          questionId: question.id,
          selectedOption: choice || null,
          correctOption: question.correctOption,
          correct: choice === question.correctOption,
          source: question.sourceType === 'official_past_question' ? 'cbt_official' : 'cbt_practice',
          answeredAt: Date.now(),
        }
      }),
    )
    setPhase('results')
  }
  finishRef.current = finishExam

  useEffect(() => {
    if (phase !== 'active') return undefined
    const deadline = Date.now() + durationSeconds * 1000
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.round((deadline - Date.now()) / 1000))
      setTimeLeft(remaining)
      if (remaining <= 0) {
        clearInterval(timer)
        finishRef.current(true)
      }
    }, 1000)
    return () => clearInterval(timer)
  }, [phase, durationSeconds])

  const startExam = () => {
    setSetupError(null)
    const selected = []

    if (mode === 'full') {
      if (fullCoverage.shortfall > 0) {
        setSetupError(
          `The verified question bank is short by ${fullCoverage.shortfall} question${
            fullCoverage.shortfall === 1 ? '' : 's'
          }. A full mock cannot be assembled without inventing questions.`,
        )
        return
      }
      for (const subject of activeSubjects) {
        const pool = filterQuestions(QUESTION_BANK, {
          subjectIds: [subject.id],
          verifiedOnly: true,
        })
        selected.push(...shuffle(pool).slice(0, quotaForSubject(UTME_FULL_MOCK, subject.id)))
      }
    } else {
      if (!singlePool.length) {
        setSetupError('No questions exist for this subject yet. Try another subject.')
        return
      }
      selected.push(...shuffle(singlePool).slice(0, Math.min(DRILL_QUESTION_COUNTS[drillMinutes], singlePool.length)))
    }

    const ordered =
      mode === 'full'
        ? selected
        : selected.sort((a, b) => a.subjectId.localeCompare(b.subjectId))

    const seconds = mode === 'full' ? UTME_FULL_MOCK.durationMinutes * 60 : drillMinutes * 60
    setQuestions(ordered)
    questionsRef.current = ordered
    setAnswers({})
    answersRef.current = {}
    setFlagged({})
    setIndex(0)
    setResult(null)
    setReviewTab('all')
    setDurationSeconds(seconds)
    setTimeLeft(seconds)
    submittedRef.current = false
    startedAtRef.current = Date.now()
    setPhase('active')
  }

  const chooseAnswer = (letter) => {
    const question = questions[index]
    if (!question) return
    setAnswers((previous) => ({ ...previous, [question.id]: letter }))
  }

  const resetSetup = () => {
    setPhase('setup')
    setQuestions([])
    setAnswers({})
    answersRef.current = {}
    setResult(null)
    setShowSubmit(false)
    submittedRef.current = false
  }

  const currentQuestion = questions[index]
  const currentSubject = currentQuestion ? SUBJECT_MAP[currentQuestion.subjectId] : null
  const answeredCount = Object.keys(answers).length
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : null

  return (
    <div className="screen">
      {phase === 'setup' && (
        <div className="mx-auto max-w-2xl space-y-5">
          <div>
            <div className="eyebrow mb-2 border-[#a7c4b4]/20 bg-[#a7c4b4]/10 text-[#b6d1c2]">
              <IconMonitor className="h-3.5 w-3.5" />
              Practice · CBT
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-100 sm:text-2xl">
              Sit a timed paper
            </h1>
            <p className="mt-1 text-sm leading-relaxed text-slate-400">
              Full mocks use verified official questions only. Subject drills use the practice bank
              and are labelled honestly.
            </p>
          </div>

          <section className="space-y-5 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
            <div>
              <p className="section-label mb-2">Format</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {[
                  {
                    id: 'full',
                    title: 'Full UTME mock',
                    detail: 'English 60 + three electives at 40 each. Verified questions only.',
                  },
                  {
                    id: 'single',
                    title: 'Single subject drill',
                    detail: 'Focused timed practice from the available question bank.',
                  },
                ].map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setMode(option.id)}
                    className={`rounded-xl border p-3.5 text-left transition ${
                      mode === option.id
                        ? 'border-[#a7c4b4]/35 bg-[#a7c4b4]/[0.07]'
                        : 'border-white/[0.07] bg-[#0e1319] hover:border-white/15'
                    }`}
                  >
                    <p className="text-sm font-medium text-slate-200">{option.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">{option.detail}</p>
                  </button>
                ))}
              </div>
            </div>

            {mode === 'full' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="section-label">Verified coverage</p>
                  <span
                    className={`text-xs font-medium ${
                      fullCoverage.shortfall ? 'text-amber-200' : 'text-emerald-200'
                    }`}
                  >
                    {fullCoverage.available}/{fullCoverage.required} available
                  </span>
                </div>
                <div className="space-y-1.5">
                  {fullCoverage.rows.map((row) => {
                    const subject = SUBJECT_MAP[row.subjectId]
                    const isShort = row.shortfall > 0
                    return (
                      <div
                        key={row.subjectId}
                        className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.06] bg-[#0e1319]/60 px-3 py-2"
                      >
                        <span className="flex items-center gap-2 text-xs text-slate-300">
                          <span className={`h-1.5 w-1.5 rounded-full ${subject?.dot || 'bg-slate-500'}`} />
                          {subject?.name || row.subjectId}
                        </span>
                        <span className={`text-xs ${isShort ? 'text-amber-200' : 'text-slate-500'}`}>
                          {row.available}/{row.required}
                          {isShort ? ` · ${row.shortfall} short` : ''}
                        </span>
                      </div>
                    )
                  })}
                </div>
                {fullCoverage.shortfall > 0 && (
                  <div className="flex items-start gap-2 rounded-xl border border-amber-400/20 bg-amber-400/[0.05] px-3 py-2.5">
                    <IconAlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-200/80" />
                    <p className="text-xs leading-relaxed text-amber-100/80">
                      A full mock needs {fullCoverage.required} verified questions. This build has{' '}
                      {fullCoverage.available}. Use a subject drill or practice until more official
                      questions are added. No placeholder questions will be generated.
                    </p>
                  </div>
                )}
                {onOpenPractice && (
                  <button type="button" onClick={onOpenPractice} className="btn-secondary text-xs">
                    Go to practice
                  </button>
                )}
              </div>
            )}

            {mode === 'single' && (
              <div className="space-y-4">
                <div>
                  <p className="section-label mb-2">Subject</p>
                  <div className="flex flex-wrap gap-1.5">
                    {activeSubjects.map((subject) => (
                      <button
                        key={subject.id}
                        type="button"
                        onClick={() => setSingleSubjectId(subject.id)}
                        className={`min-h-9 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                          singleSubjectId === subject.id
                            ? 'border-[#a7c4b4]/35 bg-[#a7c4b4]/10 text-[#d7e8de]'
                            : 'border-white/[0.07] bg-[#0e1319] text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {subject.short}
                      </button>
                    ))}
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500">
                    {singlePool.length} questions available ·{' '}
                    {singlePool.filter((question) => question.sourceType === 'official_past_question').length}{' '}
                    official
                  </p>
                </div>

                <div>
                  <p className="section-label mb-2">Duration</p>
                  <div className="grid grid-cols-3 gap-2">
                    {DRILL_DURATIONS.map((minutes) => (
                      <button
                        key={minutes}
                        type="button"
                        onClick={() => setDrillMinutes(minutes)}
                        className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                          drillMinutes === minutes
                            ? 'border-[#a7c4b4]/35 bg-[#a7c4b4]/10 text-[#d7e8de]'
                            : 'border-white/[0.07] bg-[#0e1319] text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {minutes} min
                        <span className="mt-0.5 block text-xs font-normal text-slate-500">
                          {DRILL_QUESTION_COUNTS[minutes]} questions
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {setupError && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-400/25 bg-rose-400/10 px-3 py-2.5 text-xs text-rose-200">
                <IconAlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {setupError}
              </div>
            )}

            <div className="rounded-xl border border-white/[0.06] bg-[#0e1319]/60 p-3.5 text-xs leading-relaxed text-slate-500">
              <p className="font-medium text-slate-300">Before you start</p>
              <ul className="mt-1.5 space-y-1">
                <li>• The paper submits automatically when the timer reaches zero.</li>
                <li>• You can flag questions and return to them.</li>
                <li>• Every answer is recorded to your topic mastery after submission.</li>
              </ul>
            </div>

            <button
              type="button"
              onClick={startExam}
              disabled={mode === 'full' && fullCoverage.shortfall > 0}
              className="btn-primary w-full disabled:cursor-not-allowed"
            >
              <IconMonitor className="h-4 w-4" />
              Start {mode === 'full' ? 'full mock' : 'drill'}
            </button>
          </section>
        </div>
      )}

      {phase === 'active' && currentQuestion && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {activeSubjects.map((subject) => (
                <button
                  key={subject.id}
                  type="button"
                  onClick={() => {
                    const target = questions.findIndex(
                      (question) => question.subjectId === subject.id,
                    )
                    if (target !== -1) setIndex(target)
                  }}
                  className={`min-h-8 rounded-lg px-2.5 text-xs font-medium transition ${
                    currentQuestion.subjectId === subject.id
                      ? 'bg-white/[0.08] text-slate-100'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {subject.short}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs ${
                  timeLeft < 300
                    ? 'border-rose-400/30 bg-rose-400/10 text-rose-200'
                    : 'border-white/[0.08] bg-[#0e1319] text-slate-300'
                }`}
              >
                <IconClock className="h-3.5 w-3.5" />
                {formatTime(timeLeft)}
              </span>
              <button
                type="button"
                onClick={() => setShowSubmit(true)}
                className="min-h-8 rounded-lg border border-rose-400/30 bg-rose-400/10 px-3 text-xs font-medium text-rose-200 transition hover:bg-rose-400/15"
              >
                Submit
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
            <section className="flex min-h-[360px] flex-col justify-between rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-500">
                    Question {index + 1} of {questions.length}
                  </span>
                  <span className="text-xs text-slate-500">
                    {currentSubject?.name} ·{' '}
                    {currentQuestion.sourceType === 'official_past_question'
                      ? `JAMB ${currentQuestion.examYear || ''} past question`
                      : 'Practice bank'}
                  </span>
                </div>

                <p className="text-base font-medium leading-relaxed text-slate-100">
                  {currentQuestion.question}
                </p>

                <div className="space-y-2">
                  {OPTION_KEYS.map((letter) => {
                    const isSelected = currentAnswer === letter
                    return (
                      <button
                        key={letter}
                        type="button"
                        onClick={() => chooseAnswer(letter)}
                        className={`flex min-h-12 w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${
                          isSelected
                            ? 'border-[#a7c4b4]/40 bg-[#a7c4b4]/10 text-slate-100'
                            : 'border-white/[0.07] bg-[#0e1319]/70 text-slate-300 hover:border-white/15'
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-semibold ${
                            isSelected
                              ? 'bg-[#a7c4b4] text-[#0f1a16]'
                              : 'bg-white/[0.06] text-slate-400'
                          }`}
                        >
                          {letter}
                        </span>
                        <span className="flex-1 leading-snug">
                          {currentQuestion[`option${letter}`]}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-3.5">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => setIndex((value) => Math.max(0, value - 1))}
                  className="btn-secondary text-xs disabled:opacity-40"
                >
                  <IconChevronLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFlagged((previous) => ({
                      ...previous,
                      [currentQuestion.id]: !previous[currentQuestion.id],
                    }))
                  }
                  className={`min-h-8 rounded-lg px-2.5 text-xs font-medium transition ${
                    flagged[currentQuestion.id]
                      ? 'bg-amber-400/15 text-amber-200'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {flagged[currentQuestion.id] ? 'Flagged' : 'Flag'}
                </button>
                {index === questions.length - 1 ? (
                  <button type="button" onClick={() => finishExam(false)} className="btn-primary text-xs">
                    Finish
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIndex((value) => Math.min(questions.length - 1, value + 1))}
                    className="btn-primary text-xs"
                  >
                    Next
                    <IconChevronRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </section>

            <aside className="space-y-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-400">Question palette</p>
                <span className="text-xs text-slate-500">
                  {answeredCount}/{questions.length}
                </span>
              </div>
              <div className="grid max-h-[360px] grid-cols-5 gap-1.5 overflow-y-auto pr-1">
                {questions.map((question, position) => {
                  const isAnswered = Boolean(answers[question.id])
                  const isFlagged = Boolean(flagged[question.id])
                  return (
                    <button
                      key={question.id}
                      type="button"
                      onClick={() => setIndex(position)}
                      className={`flex h-8 items-center justify-center rounded-lg text-xs font-medium transition ${
                        isFlagged
                          ? 'bg-amber-400/80 text-slate-950'
                          : isAnswered
                          ? 'bg-[#a7c4b4]/80 text-[#0f1a16]'
                          : 'bg-[#0e1319] text-slate-500 hover:bg-white/[0.06]'
                      } ${position === index ? 'ring-2 ring-[#a7c4b4]/60 ring-offset-2 ring-offset-[#0e1319]' : ''}`}
                    >
                      {position + 1}
                    </button>
                  )
                })}
              </div>
              <div className="grid grid-cols-2 gap-1 border-t border-white/[0.06] pt-2.5 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded bg-[#a7c4b4]/80" /> Answered
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded bg-amber-400/80" /> Flagged
                </span>
              </div>
            </aside>
          </div>

          {showSubmit && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
              <div className="w-full max-w-md rounded-2xl border border-white/[0.1] bg-[#151b22] p-5">
                <h3 className="text-sm font-semibold text-slate-100">Submit this paper?</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  You have answered {answeredCount} of {questions.length} questions.
                  {questions.length - answeredCount > 0
                    ? ` ${questions.length - answeredCount} will be marked unanswered.`
                    : ''}
                </p>
                <div className="mt-4 flex justify-end gap-2 border-t border-white/[0.07] pt-4">
                  <button
                    type="button"
                    onClick={() => setShowSubmit(false)}
                    className="btn-secondary text-xs"
                  >
                    Keep working
                  </button>
                  <button
                    type="button"
                    onClick={() => finishExam(false)}
                    className="btn-primary text-xs"
                  >
                    Submit paper
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {phase === 'results' && result && (
        <div className="space-y-5">
          <section className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-7">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="section-label">Paper complete</p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-100 sm:text-2xl">
                  {result.examMode === 'full' ? 'Full UTME mock' : 'Subject drill'}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  {result.totalCorrect} correct · {result.totalIncorrect} incorrect ·{' '}
                  {result.totalUnanswered} unanswered
                  {result.autoTimeout ? ' · time expired' : ''}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-3xl font-semibold text-slate-100">
                  {result.totalScore}
                  <span className="text-base font-normal text-slate-500"> / {result.maxScore}</span>
                </p>
                <p className="text-xs text-slate-500">
                  {Math.round((result.timeSpentSeconds || 0) / 60)} minutes used
                </p>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {Object.entries(result.subjectBreakdown).map(([subjectId, breakdown]) => {
              const subject = SUBJECT_MAP[subjectId]
              return (
                <div
                  key={subjectId}
                  className="rounded-2xl border border-white/[0.07] bg-white/[0.022] p-3.5"
                >
                  <p className="text-xs text-slate-500">{subject?.short || subjectId}</p>
                  <p className="mt-1 text-xl font-semibold text-slate-100">
                    {breakdown.score}
                    <span className="text-xs font-normal text-slate-500"> /100</span>
                  </p>
                  <p className="text-xs text-slate-500">
                    {breakdown.correct}/{breakdown.total} correct
                  </p>
                </div>
              )
            })}
          </div>

          <section className="space-y-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-100">Review</h3>
              <div className="flex gap-1">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'incorrect', label: 'Incorrect' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setReviewTab(item.id)}
                    className={`min-h-8 rounded-lg px-2.5 text-xs font-medium transition ${
                      reviewTab === item.id
                        ? 'bg-white/[0.08] text-slate-100'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              {questions
                .filter((question) =>
                  reviewTab === 'incorrect'
                    ? answers[question.id] !== question.correctOption
                    : true,
                )
                .map((question, position) => {
                  const choice = answers[question.id]
                  const isCorrect = choice === question.correctOption
                  return (
                    <div
                      key={question.id}
                      className={`rounded-xl border p-3.5 ${
                        isCorrect
                          ? 'border-emerald-400/20 bg-emerald-400/[0.04]'
                          : 'border-rose-400/20 bg-rose-400/[0.04]'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <p className="min-w-0 flex-1 text-sm leading-relaxed text-slate-200">
                          {position + 1}. {question.question}
                        </p>
                        <span
                          className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-medium ${
                            isCorrect
                              ? 'bg-emerald-400/15 text-emerald-200'
                              : 'bg-rose-400/15 text-rose-200'
                          }`}
                        >
                          {isCorrect ? 'Correct' : choice ? `Chose ${choice}` : 'Unanswered'}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-slate-400">
                        Correct option: <span className="font-semibold text-slate-200">{question.correctOption}</span>
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-400">
                        {question.explanation}
                      </p>
                    </div>
                  )
                })}
            </div>
          </section>

          <div className="flex flex-col justify-center gap-2 sm:flex-row">
            <button type="button" onClick={resetSetup} className="btn-primary">
              Take another paper
            </button>
            {onOpenPractice && (
              <button type="button" onClick={onOpenPractice} className="btn-secondary">
                <IconTarget className="h-4 w-4" />
                Practise weak topics
              </button>
            )}
            {onNavigateToPlanner && (
              <button type="button" onClick={onNavigateToPlanner} className="btn-secondary">
                Update plan
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
