import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '../state/useStore.jsx'
import { GET_SUBJECT_TOPICS, FULL_TOPIC_MAP } from '../data/fullSyllabus.js'
import { QUESTION_BANK } from '../data/questionBank.js'
import {
  IconAlertTriangle,
  IconChevronRight,
  IconCheck,
  IconChevronLeft,
  IconClock,
  IconMonitor,
  IconTarget,
  IconX,
} from '../components/Icons.jsx'

const OPTION_KEYS = ['A', 'B', 'C', 'D']
const DRILL_SIZES = [10, 20, 30]
const TIMED_OPTIONS = [
  { value: 0, label: 'Untimed' },
  { value: 15, label: '15 min' },
  { value: 30, label: '30 min' },
]

function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function formatClock(totalSeconds) {
  const minutes = Math.floor(Math.max(0, totalSeconds) / 60)
  const seconds = Math.max(0, totalSeconds) % 60
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`
}

export default function PracticeHub({ initialTopicId, onOpenLesson, onOpenCbt }) {
  const { activeSubjects, states, attempts, recordAttempt } = useStore()
  const initialTopic = initialTopicId ? FULL_TOPIC_MAP[initialTopicId] : null

  const [tab, setTab] = useState('drill') // 'drill' | 'mistakes'
  const [phase, setPhase] = useState('setup') // 'setup' | 'active' | 'summary'
  const [subjectId, setSubjectId] = useState(
    initialTopic?.subjectId || activeSubjects[0]?.id || 'english',
  )
  const [topicId, setTopicId] = useState(initialTopic?.id || 'all')
  const [difficulty, setDifficulty] = useState('any')
  const [size, setSize] = useState(10)
  const [timedMinutes, setTimedMinutes] = useState(0)
  const [questions, setQuestions] = useState([])
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [startedAt, setStartedAt] = useState(null)
  const [secondsLeft, setSecondsLeft] = useState(null)
  const [result, setResult] = useState(null)
  const [setupError, setSetupError] = useState(null)

  const answersRef = useRef({})
  const questionsRef = useRef([])
  const finishRef = useRef(() => {})

  const currentSubject = activeSubjects.find((subject) => subject.id === subjectId)
  const topicOptions = useMemo(() => GET_SUBJECT_TOPICS(subjectId), [subjectId])

  const pool = useMemo(() => {
    return QUESTION_BANK.filter((question) => {
      if (question.subjectId !== subjectId) return false
      if (topicId !== 'all' && question.topicId !== topicId) return false
      if (difficulty !== 'any' && question.difficulty !== difficulty) return false
      return true
    })
  }, [subjectId, topicId, difficulty])

  const mistakeAttempts = useMemo(() => {
    return (attempts || [])
      .filter((attempt) => attempt && attempt.correct === false && attempt.topicId)
      .slice(0, 40)
  }, [attempts])

  // Keep refs current so the countdown never grades a stale snapshot.
  useEffect(() => {
    answersRef.current = answers
  }, [answers])
  useEffect(() => {
    questionsRef.current = questions
  }, [questions])

  const finishDrill = (autoSubmit = false) => {
    if (!questionsRef.current.length) return
    const finalAnswers = answersRef.current
    let correct = 0
    let answered = 0
    for (const question of questionsRef.current) {
      const choice = finalAnswers[question.id]
      if (choice) answered += 1
      if (choice === question.correctOption) correct += 1
    }
    setResult({
      total: questionsRef.current.length,
      correct,
      answered,
      autoSubmit,
      seconds:
        startedAt && timedMinutes > 0
          ? Math.max(0, timedMinutes * 60 - (secondsLeft || 0))
          : null,
    })
    setPhase('summary')
    setSecondsLeft(null)
  }
  finishRef.current = finishDrill

  useEffect(() => {
    if (phase !== 'active' || timedMinutes <= 0) return undefined
    const deadline = Date.now() + timedMinutes * 60 * 1000
    setSecondsLeft(timedMinutes * 60)

    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.round((deadline - Date.now()) / 1000))
      setSecondsLeft(remaining)
      if (remaining <= 0) {
        clearInterval(timer)
        finishRef.current(true)
      }
    }, 1000)

    return () => clearInterval(timer)
  }, [phase, timedMinutes])

  const startDrill = () => {
    setSetupError(null)
    if (pool.length === 0) {
      setSetupError('No questions exist for that subject and topic yet. Choose another topic.')
      return
    }
    const selected = shuffle(pool).slice(0, Math.min(size, pool.length))
    setQuestions(selected)
    setAnswers({})
    answersRef.current = {}
    setIndex(0)
    setResult(null)
    setStartedAt(Date.now())
    setPhase('active')
  }

  const chooseAnswer = (question, letter) => {
    if (answersRef.current[question.id]) return
    const nextAnswers = { ...answersRef.current, [question.id]: letter }
    answersRef.current = nextAnswers
    setAnswers(nextAnswers)
    recordAttempt({
      id: `practice-${question.id}-${Date.now()}`,
      topicId: question.topicId,
      subjectId: question.subjectId,
      questionId: question.id,
      questionText: question.question,
      selectedOption: letter,
      correctOption: question.correctOption,
      correct: letter === question.correctOption,
      source: 'practice',
      difficulty: question.difficulty,
      answeredAt: Date.now(),
    })
  }

  const resetSetup = () => {
    setPhase('setup')
    setQuestions([])
    setAnswers({})
    answersRef.current = {}
    setResult(null)
    setSecondsLeft(null)
    setIndex(0)
  }

  const currentQuestion = questions[index]
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : null
  const answeredCount = Object.keys(answers).length
  const progressPercent = questions.length
    ? Math.round((answeredCount / questions.length) * 100)
    : 0

  return (
    <div className="screen">
      <div className="screen-header">
        <div>
          <div className="eyebrow mb-2 border-[#a7c4b4]/20 bg-[#a7c4b4]/10 text-[#b6d1c2]">
            <IconTarget className="h-3.5 w-3.5" />
            Practice
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-100 sm:text-2xl">
            Turn understanding into evidence
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-400">
            Short, focused drills. Every answer is recorded so mastery and revision are based on what
            you actually got right.
          </p>
        </div>
        {onOpenCbt && (
          <button type="button" onClick={onOpenCbt} className="btn-secondary self-start">
            <IconMonitor className="h-4 w-4" />
            CBT mock
          </button>
        )}
      </div>

      <div className="flex gap-1 rounded-xl border border-white/[0.06] bg-white/[0.022] p-1">
        {[
          { id: 'drill', label: 'Topic drill' },
          { id: 'mistakes', label: `Mistake review${mistakeAttempts.length ? ` (${mistakeAttempts.length})` : ''}` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`min-h-9 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
              tab === item.id
                ? 'bg-white/[0.07] text-slate-100'
                : 'text-slate-500 hover:bg-white/[0.035] hover:text-slate-300'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'drill' && phase === 'setup' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section className="space-y-5 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
            <div>
              <p className="section-label mb-2">Subject</p>
              <div className="flex flex-wrap gap-2">
                {activeSubjects.map((subject) => (
                  <button
                    key={subject.id}
                    type="button"
                    onClick={() => {
                      setSubjectId(subject.id)
                      setTopicId('all')
                    }}
                    className={`min-h-9 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                      subjectId === subject.id
                        ? 'border-[#a7c4b4]/35 bg-[#a7c4b4]/10 text-[#d7e8de]'
                        : 'border-white/[0.07] bg-white/[0.02] text-slate-400 hover:border-white/15 hover:text-slate-200'
                    }`}
                  >
                    {subject.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="section-label mb-2">Topic</p>
              <select
                value={topicId}
                onChange={(event) => setTopicId(event.target.value)}
                className="w-full rounded-xl border border-white/[0.08] bg-[#0e1319] px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-[#a7c4b4]/45"
              >
                <option value="all">All {currentSubject?.name} topics</option>
                {topicOptions.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.id} — {topic.title}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-slate-500">
                {pool.length} available question{pool.length === 1 ? '' : 's'} with the current
                filters.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="section-label mb-2">Difficulty</p>
                <div className="flex flex-wrap gap-1.5">
                  {['any', 'easy', 'medium', 'hard'].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setDifficulty(value)}
                      className={`min-h-9 rounded-lg border px-3 py-1.5 text-xs font-medium capitalize transition ${
                        difficulty === value
                          ? 'border-white/20 bg-white/[0.08] text-slate-100'
                          : 'border-white/[0.06] bg-white/[0.02] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="section-label mb-2">Questions</p>
                <div className="flex gap-1.5">
                  {DRILL_SIZES.map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setSize(value)}
                      className={`min-h-9 flex-1 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                        size === value
                          ? 'border-white/20 bg-white/[0.08] text-slate-100'
                          : 'border-white/[0.06] bg-white/[0.02] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <p className="section-label mb-2">Timer</p>
              <div className="flex flex-wrap gap-1.5">
                {TIMED_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setTimedMinutes(option.value)}
                    className={`min-h-9 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      timedMinutes === option.value
                        ? 'border-white/20 bg-white/[0.08] text-slate-100'
                        : 'border-white/[0.06] bg-white/[0.02] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {setupError && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-400/10 px-3 py-2.5 text-xs text-amber-200">
                <IconAlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {setupError}
              </div>
            )}

            <button
              type="button"
              onClick={startDrill}
              disabled={pool.length === 0}
              className="btn-primary w-full disabled:cursor-not-allowed"
            >
              Start drill
              <IconChevronRight className="h-4 w-4" />
            </button>
          </section>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
              <p className="section-label">Today</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Practice updates mastery only after consistent accuracy. A single lucky answer never
                marks a topic mastered.
              </p>
              <div className="mt-4 space-y-2 text-xs text-slate-500">
                <p>• 5+ attempts at 80%+ accuracy verifies mastery.</p>
                <p>• Wrong answers return within 1–3 days.</p>
                <p>• Every attempt is stored offline on this device.</p>
              </div>
            </div>
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
              <p className="section-label">Questions answered</p>
              <p className="mt-1 text-2xl font-semibold text-slate-100">{attempts?.length || 0}</p>
              <p className="text-xs text-slate-500">on this device</p>
            </div>
          </aside>
        </div>
      )}

      {tab === 'drill' && phase === 'active' && currentQuestion && (
        <div className="mx-auto max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">
            <button
              type="button"
              onClick={resetSetup}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-slate-400 transition hover:text-slate-200"
            >
              <IconX className="h-4 w-4" />
              End drill
            </button>
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span>
                {answeredCount} / {questions.length} answered
              </span>
              {secondsLeft !== null && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 font-mono ${
                    secondsLeft < 60
                      ? 'border-rose-400/30 bg-rose-400/10 text-rose-200'
                      : 'border-white/[0.08] bg-white/[0.03]'
                  }`}
                >
                  <IconClock className="h-3.5 w-3.5" />
                  {formatClock(secondsLeft)}
                </span>
              )}
            </div>
          </div>

          <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
            <div
              className="h-full rounded-full bg-[#a7c4b4]/70 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <section className="space-y-5 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">
                Question {index + 1} of {questions.length}
              </span>
              <span className="rounded-md bg-white/[0.05] px-2 py-0.5 text-xs capitalize text-slate-400">
                {currentQuestion.difficulty} · {currentQuestion.sourceType === 'official_past_question' ? 'Official past question' : 'Practice question'}
              </span>
            </div>

            <p className="text-base font-medium leading-relaxed text-slate-100">
              {currentQuestion.question}
            </p>

            <div className="space-y-2">
              {OPTION_KEYS.map((letter) => {
                const text = currentQuestion[`option${letter}`]
                const isSelected = currentAnswer === letter
                const revealed = Boolean(currentAnswer)
                const isCorrect = letter === currentQuestion.correctOption
                return (
                  <button
                    key={letter}
                    type="button"
                    disabled={revealed}
                    onClick={() => chooseAnswer(currentQuestion, letter)}
                    className={`flex min-h-12 w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-sm transition ${
                      revealed
                        ? isCorrect
                          ? 'border-emerald-400/35 bg-emerald-400/10 text-emerald-100'
                          : isSelected
                          ? 'border-rose-400/35 bg-rose-400/10 text-rose-100'
                          : 'border-white/[0.04] bg-transparent text-slate-500'
                        : 'border-white/[0.08] bg-[#0e1319]/70 text-slate-300 hover:border-white/20 hover:bg-[#151b22]'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-semibold ${
                        revealed && isCorrect
                          ? 'bg-emerald-400/20 text-emerald-200'
                          : revealed && isSelected
                          ? 'bg-rose-400/20 text-rose-200'
                          : 'bg-white/[0.06] text-slate-400'
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="flex-1 leading-snug">{text}</span>
                    {revealed && isCorrect && <IconCheck className="h-4 w-4 shrink-0" />}
                  </button>
                )
              })}
            </div>

            {currentAnswer && (
              <div className="rounded-xl border border-white/[0.07] bg-[#0e1319]/70 p-4">
                <p
                  className={`text-xs font-semibold ${
                    currentAnswer === currentQuestion.correctOption
                      ? 'text-emerald-300'
                      : 'text-rose-300'
                  }`}
                >
                  {currentAnswer === currentQuestion.correctOption
                    ? 'Correct'
                    : `Not quite — the answer is ${currentQuestion.correctOption}`}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                  {currentQuestion.explanation}
                </p>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 border-t border-white/[0.07] pt-4">
              <button
                type="button"
                disabled={index === 0}
                onClick={() => setIndex((value) => Math.max(0, value - 1))}
                className="btn-secondary disabled:opacity-40"
              >
                <IconChevronLeft className="h-4 w-4" />
                Previous
              </button>
              {index === questions.length - 1 ? (
                <button type="button" onClick={() => finishDrill(false)} className="btn-primary">
                  Finish drill
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIndex((value) => Math.min(questions.length - 1, value + 1))}
                  className="btn-primary"
                >
                  Next
                  <IconChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </section>
        </div>
      )}

      {tab === 'drill' && phase === 'summary' && result && (
        <div className="mx-auto max-w-2xl space-y-5">
          <section className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6 text-center sm:p-8">
            <p className="section-label">Drill complete</p>
            <p className="mt-3 text-4xl font-semibold tracking-tight text-slate-100">
              {result.correct}
              <span className="text-lg font-normal text-slate-500"> / {result.total}</span>
            </p>
            <p className="mt-2 text-sm text-slate-400">
              {result.answered} answered
              {result.autoSubmit ? ' · submitted when the timer ended' : ''}
            </p>
            <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
              <button type="button" onClick={resetSetup} className="btn-primary">
                New drill
              </button>
              <button
                type="button"
                onClick={() => setTab('mistakes')}
                className="btn-secondary"
              >
                Review mistakes
              </button>
            </div>
          </section>
        </div>
      )}

      {tab === 'mistakes' && (
        <section className="space-y-4">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
            <h2 className="text-sm font-semibold text-slate-100">Recent mistakes</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-400">
              These are the questions you got wrong. Re-read the explanation, then revisit the topic
              in Learn.
            </p>
          </div>

          {mistakeAttempts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/[0.08] px-5 py-12 text-center">
              <p className="text-sm font-medium text-slate-300">No mistakes recorded yet.</p>
              <p className="mt-1 text-sm text-slate-500">
                Complete a drill and every wrong answer will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {mistakeAttempts.map((attempt) => {
                const question = QUESTION_BANK.find((item) => item.id === attempt.questionId)
                const topic = FULL_TOPIC_MAP[attempt.topicId]
                return (
                  <div
                    key={attempt.id}
                    className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-500">
                          {topic?.title || attempt.topicId}
                          {attempt.source ? ` · ${attempt.source.replace('_', ' ')}` : ''}
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-slate-200">
                          {question?.question || attempt.questionText || 'Question no longer in the bank.'}
                        </p>
                      </div>
                      <span className="rounded-md bg-rose-400/10 px-2 py-0.5 text-xs font-medium text-rose-200">
                        {attempt.selectedOption || '—'} → {attempt.correctOption}
                      </span>
                    </div>

                    {question?.explanation && (
                      <p className="mt-2 text-sm leading-relaxed text-slate-400">
                        {question.explanation}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-2">
                      {onOpenLesson && FULL_TOPIC_MAP[attempt.topicId] && (
                        <button
                          type="button"
                          onClick={() => onOpenLesson(attempt.topicId)}
                          className="text-xs font-medium text-[#b6d1c2] transition hover:text-[#d7e8de]"
                        >
                          Revisit topic →
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
