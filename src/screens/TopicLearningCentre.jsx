import { useState, useMemo, useEffect } from 'react'
import { useStore } from '../state/useStore.jsx'
import { GET_SUBJECT_TOPICS, FULL_TOPIC_MAP } from '../data/fullSyllabus.js'
import { getLessonForTopic } from '../data/lessonsData.js'
import {
  generateLesson,
  generateQuestions,
  loadCachedLesson,
  saveCachedLesson,
} from '../lib/aiClient.js'
import {
  IconGraduationCap,
  IconCheck,
  IconCheckCircle,
  IconAlertTriangle,
  IconBookOpen,
  IconTarget,
  IconChevronRight,
  IconBrain,
} from '../components/Icons.jsx'

const OPTION_LETTERS = ['A', 'B', 'C', 'D']

function normalizeAiLesson(raw) {
  if (!raw) return null
  return {
    ...raw,
    workedExamples: (raw.workedExamples || []).map((example) => ({
      question: example.question,
      options: Array.isArray(example.options) ? example.options : [],
      correctAnswer: example.answer || example.correctAnswer,
      stepByStepSolution:
        (example.steps || [])
          .map((step, index) => `Step ${index + 1}: ${step}`)
          .join('\n') ||
        example.stepByStepSolution ||
        '',
    })),
    knowledgeCheck: (raw.knowledgeCheck || []).map((quiz) => ({
      ...quiz,
      options: Array.isArray(quiz.options) ? quiz.options : [],
      correct: quiz.correctOption || quiz.correct,
    })),
    rhymes: (raw.rhymes || []).map((rhyme) => ({
      title: rhyme.title || '',
      lines: Array.isArray(rhyme.lines) ? rhyme.lines : [],
    })),
  }
}

export default function TopicLearningCentre({ initialTopicId, onOpenAccount }) {
  const { activeSubjects, states, setStatus, authUser } = useStore()

  // Deep links (syllabus / diagnostic / planner) must open the topic's own
  // subject, not whichever subject happens to be first in the tab bar.
  const initialTopic = initialTopicId ? FULL_TOPIC_MAP[initialTopicId] : null
  const initialSubjectId =
    initialTopic && activeSubjects.some((s) => s.id === initialTopic.subjectId)
      ? initialTopic.subjectId
      : activeSubjects[0]?.id || 'english'

  const [selectedSubjectId, setSelectedSubjectId] = useState(initialSubjectId)
  const currentSubject = activeSubjects.find((s) => s.id === selectedSubjectId) || activeSubjects[0]
  const subjectTopics = useMemo(() => GET_SUBJECT_TOPICS(currentSubject?.id), [currentSubject?.id])

  const [selectedTopicId, setSelectedTopicId] = useState(
    initialTopic?.id || subjectTopics[0]?.id || 'E12'
  )
  // One answer per knowledge-check question, keyed by question index.
  const [quizAnswers, setQuizAnswers] = useState({})

  const [aiLesson, setAiLesson] = useState(null)
  const [aiLessonBusy, setAiLessonBusy] = useState(false)
  const [aiLessonError, setAiLessonError] = useState(null)
  const [aiQuestions, setAiQuestions] = useState(null)
  const [aiQuestionsBusy, setAiQuestionsBusy] = useState(false)
  const [aiQuestionsError, setAiQuestionsError] = useState(null)
  const [aiAnswers, setAiAnswers] = useState({})
  const [aiRhymesBusy, setAiRhymesBusy] = useState(false)
  const [aiRhymesError, setAiRhymesError] = useState(null)
  const [cramExpanded, setCramExpanded] = useState({})

  // Selected topic object
  const topic = FULL_TOPIC_MAP[selectedTopicId] || subjectTopics[0] || {
    id: 'E12',
    title: 'Grammar — Mood, Tense & Concord',
    subjectId: 'english',
    scope: 'Concord and agreement rules',
  }

  // When the centre is opened via a deep link, the subject tabs follow the
  // subject that owns the opened topic.
  const linkedSubject = activeSubjects.find(
    (s) => s.id === FULL_TOPIC_MAP[selectedTopicId]?.subjectId,
  )
  const effectiveSubject = linkedSubject || currentSubject
  const effectiveSubjectTopics = useMemo(
    () => GET_SUBJECT_TOPICS(effectiveSubject?.id),
    [effectiveSubject?.id],
  )

  // Restore any AI lesson cached for this topic and clear stale drill state.
  useEffect(() => {
    setAiLesson(loadCachedLesson(topic.id))
    setAiLessonError(null)
    setAiQuestions(null)
    setAiQuestionsError(null)
    setAiAnswers({})
    setQuizAnswers({})
  }, [topic.id])

  const localLesson = useMemo(() => getLessonForTopic(topic), [topic])
  const lesson = aiLesson ? normalizeAiLesson(aiLesson) : localLesson
  const hasRhymes = Boolean(lesson?.rhymes?.length)
  const topicStatus = states[topic.id]?.status || 'untriaged'
  const isUsingAiLesson = Boolean(aiLesson)

  const runAiRhymes = async () => {
    if (!authUser) {
      setAiRhymesError('Sign in to generate cram rhymes.')
      return
    }
    setAiRhymesBusy(true)
    setAiRhymesError(null)
    try {
      const result = await generateLesson(topic.id, { force: true })
      setAiLesson(result.lesson)
      saveCachedLesson(topic.id, result.lesson)
    } catch (error) {
      setAiRhymesError(error.message || 'Failed to generate cram rhymes.')
    } finally {
      setAiRhymesBusy(false)
    }
  }

  const runAiLesson = async () => {
    if (!authUser) {
      setAiLessonError('Sign in to generate an AI lesson.')
      return
    }
    setAiLessonBusy(true)
    setAiLessonError(null)
    try {
      const result = await generateLesson(topic.id)
      setAiLesson(result.lesson)
      saveCachedLesson(topic.id, result.lesson)
    } catch (error) {
      setAiLessonError(error.message || 'AI lesson generation failed.')
    } finally {
      setAiLessonBusy(false)
    }
  }

  const runAiQuestions = async () => {
    if (!authUser) {
      setAiQuestionsError('Sign in to generate AI practice questions.')
      return
    }
    setAiQuestionsBusy(true)
    setAiQuestionsError(null)
    setAiAnswers({})
    try {
      const result = await generateQuestions({
        topicId: topic.id,
        count: 6,
        difficulty: 'hard',
      })
      setAiQuestions(result)
    } catch (error) {
      setAiQuestionsError(error.message || 'AI question generation failed.')
    } finally {
      setAiQuestionsBusy(false)
    }
  }

  return (
    <div className="space-y-6 pb-16 animate-pop">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold mb-1.5">
            <IconGraduationCap className="w-3.5 h-3.5" />
            AI Topic Learning Centre
          </div>
          <h1 className="text-xl md:text-2xl font-black text-slate-100 tracking-tight">
            Syllabus Lessons & Worked Examples
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Step-by-step conceptual explanations, formulas, common pitfalls, and verified resources.
          </p>
        </div>

        {/* Current status pill */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Current Status:</span>
          <span
            className={`text-xs font-bold px-2.5 py-1 rounded-xl border ${
              topicStatus === 'learnt'
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : topicStatus === 'needs_work'
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : topicStatus === 'yet_to_learn'
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            {topicStatus === 'learnt'
              ? 'Learnt'
              : topicStatus === 'needs_work'
              ? 'Needs Work'
              : topicStatus === 'yet_to_learn'
              ? 'Yet to Learn'
              : 'Untriaged'}
          </span>
        </div>
      </div>

      {/* Subject Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 border-b border-slate-800">
        {activeSubjects.map((s) => {
          const isActive = s.id === effectiveSubject?.id
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSelectedSubjectId(s.id)
                const firstT = GET_SUBJECT_TOPICS(s.id)[0]
                if (firstT) {
                  setSelectedTopicId(firstT.id)
                  setQuizAnswers({})
                }
              }}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                isActive
                  ? 'bg-slate-800 text-slate-100 border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${s.dot}`} />
              <span>{s.name}</span>
            </button>
          )
        })}
      </div>

      {/* Main Layout: Topic Sidebar + Lesson Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Topic Selector List */}
        <div className="lg:col-span-1 rounded-2xl border border-slate-800 bg-slate-900/60 p-3 max-h-[70vh] overflow-y-auto space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 px-2 py-1 block">
            {effectiveSubject?.name} Topics
          </span>
          {effectiveSubjectTopics.map((t) => {
            const isSelected = t.id === topic.id
            const st = states[t.id]?.status || 'untriaged'

            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setSelectedTopicId(t.id)
                  setQuizAnswers({})
                }}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs transition flex items-center justify-between ${
                  isSelected
                    ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <div className="truncate mr-2">
                  <span className="font-mono text-[10px] text-slate-500 mr-1.5">{t.id}</span>
                  <span>{t.title}</span>
                </div>
                <span
                  className={`h-2 w-2 rounded-full shrink-0 ${
                    st === 'learnt'
                      ? 'bg-emerald-400'
                      : st === 'needs_work'
                      ? 'bg-amber-400'
                      : st === 'yet_to_learn'
                      ? 'bg-rose-400'
                      : 'bg-slate-700'
                  }`}
                />
              </button>
            )
          })}
        </div>

        {/* Right Lesson Body */}
        <div className="lg:col-span-3 space-y-6">
          {/* Lesson Hero Banner */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <span className={`text-xs font-bold px-2 py-0.5 rounded ${effectiveSubject?.badge}`}>
                {effectiveSubject?.name}
              </span>
              <span className="text-xs font-mono font-bold text-slate-500">{topic.id}</span>
            </div>

            <h2 className="text-xl font-extrabold text-slate-100">{lesson.title}</h2>
            
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-950 p-4 rounded-xl border border-slate-800">
              {lesson.introduction}
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2 text-[10px]">
                <span
                  className={`font-bold px-2 py-0.5 rounded ${
                    isUsingAiLesson
                      ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {isUsingAiLesson ? 'AI-generated lesson' : 'Curated lesson'}
                </span>
                {isUsingAiLesson && aiLesson?.source ? (
                  <span className="text-slate-500">{aiLesson.source}</span>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {authUser ? (
                  <button
                    type="button"
                    onClick={runAiLesson}
                    disabled={aiLessonBusy}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-indigo-500 text-white hover:bg-indigo-400 disabled:opacity-60 transition"
                  >
                    <IconBrain className="w-3.5 h-3.5" />
                    {aiLessonBusy
                      ? 'Writing lesson…'
                      : isUsingAiLesson
                      ? 'Regenerate AI lesson'
                      : 'Generate AI lesson'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenAccount}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-indigo-500 text-white hover:bg-indigo-400 transition"
                  >
                    <IconBrain className="w-3.5 h-3.5" />
                    Sign in for AI lesson
                  </button>
                )}
                {isUsingAiLesson && (
                  <button
                    type="button"
                    onClick={() => setAiLesson(null)}
                    className="px-3 py-1.5 rounded-xl text-[11px] font-bold border border-slate-700 text-slate-300 hover:bg-slate-800 transition"
                  >
                    Use curated
                  </button>
                )}
              </div>
            </div>

            {aiLessonBusy && (
              <p className="text-[11px] text-slate-400 flex items-center gap-2">
                <span className="h-3 w-3 animate-spin rounded-full border-2 border-slate-700 border-t-indigo-400" />
                Building a syllabus-aligned lesson with worked examples. This takes 15–40 seconds.
              </p>
            )}

            {aiLessonError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-200">
                {aiLessonError}
              </div>
            )}
          </div>

          {/* Key Definitions Cards */}
          {lesson.keyDefinitions && lesson.keyDefinitions.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Core Definitions & Principles
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {lesson.keyDefinitions.map((def, i) => (
                  <div key={i} className="p-4 rounded-xl border border-slate-800 bg-slate-950 space-y-1">
                    <h4 className="text-xs font-bold text-emerald-400">{def.term}</h4>
                    <p className="text-xs text-slate-300 leading-relaxed">{def.definition}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Formulas / Rules Card */}
          {lesson.formulasOrRules && lesson.formulasOrRules.length > 0 && (
            <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/5 p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                Key Formulas & Working Rules
              </h3>
              <div className="space-y-2">
                {lesson.formulasOrRules.map((rule, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl bg-slate-950 border border-indigo-500/20 text-xs font-mono text-indigo-200"
                  >
                    {rule}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step-by-Step Worked Examples */}
          {lesson.workedExamples && lesson.workedExamples.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Step-by-Step Worked UTME Examples
              </h3>
              {lesson.workedExamples.map((ex, i) => (
                <div key={i} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-3">
                  <div className="flex items-start gap-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 shrink-0">
                      Example {i + 1}
                    </span>
                    <p className="text-xs sm:text-sm font-bold text-slate-200">{ex.question}</p>
                  </div>

                  {ex.options && ex.options.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-400 pl-2">
                      {ex.options.map((opt, oIdx) => (
                        <span key={oIdx}>{opt}</span>
                      ))}
                    </div>
                  )}

                  <div className="mt-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                      <IconCheckCircle className="w-4 h-4" />
                      <span>Correct Answer: Option {ex.correctAnswer}</span>
                    </div>
                    <pre className="text-xs text-slate-300 whitespace-pre-wrap font-sans leading-relaxed">
                      {ex.stepByStepSolution}
                    </pre>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Common Exam Pitfalls */}
          {lesson.commonMistakes && lesson.commonMistakes.length > 0 && (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5 space-y-3">
              <div className="flex items-center gap-2 text-amber-400">
                <IconAlertTriangle className="w-4 h-4" />
                <h3 className="text-xs font-bold uppercase tracking-wider">
                  Common UTME Examination Pitfalls & Traps
                </h3>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                {lesson.commonMistakes.map((mistake, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-amber-400 font-bold">⚠️</span>
                    <span>{mistake}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Interactive Knowledge Check */}
          {lesson.knowledgeCheck && lesson.knowledgeCheck.length > 0 && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Quick Knowledge Check
                </h3>
                <span className="text-[11px] text-slate-500">Test understanding right now</span>
              </div>

              {lesson.knowledgeCheck.map((quiz, qIdx) => {
                const answer = quizAnswers[qIdx]
                const answered = Boolean(answer)
                return (
                  <div key={qIdx} className="space-y-3">
                    <p className="text-xs sm:text-sm font-bold text-slate-200">{quiz.question}</p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(quiz.options || []).map((opt, oIdx) => {
                        const letter = opt.charAt(0)
                        const isSelected = answer === letter
                        const isCorrect = letter === quiz.correct

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={answered}
                            onClick={() =>
                              setQuizAnswers((previous) => ({ ...previous, [qIdx]: letter }))
                            }
                            className={`p-3 rounded-xl border text-left text-xs transition flex items-center justify-between ${
                              answered
                                ? isCorrect
                                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 font-bold'
                                  : isSelected
                                  ? 'bg-rose-500/20 border-rose-500/50 text-rose-300 font-bold'
                                  : 'bg-slate-950 border-slate-800 text-slate-500'
                                : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-900'
                            }`}
                          >
                            <span>{opt}</span>
                            {answered && isCorrect && (
                              <IconCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                            )}
                          </button>
                        )
                      })}
                    </div>

                    {answered && (
                      <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                        <p
                          className={`font-bold ${
                            answer === quiz.correct ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {answer === quiz.correct ? '🎉 Correct!' : '❌ Incorrect'}
                        </p>
                        <p className="text-slate-400">{quiz.explanation}</p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {/* Quick Cram — Rhymes & Mnemonics, serious JAMB memory hooks */}
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2">
                <div className="p-1.5 rounded-lg bg-rose-500/15 text-rose-300 shrink-0">
                  <IconBookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-rose-300">
                    Quick Cram — Rhymes & Mnemonics
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Rhythmic, repeatable cram hooks for real JAMB questions — one line per key
                    point. Say them aloud while reviewing.
                  </p>
                </div>
              </div>

              {authUser ? (
                <button
                  type="button"
                  onClick={runAiRhymes}
                  disabled={aiRhymesBusy}
                  className="px-3 py-1.5 rounded-xl text-[11px] font-bold bg-rose-500 text-white hover:bg-rose-400 disabled:opacity-60 transition shrink-0"
                >
                  {aiRhymesBusy ? 'Writing rhymes…' : 'Generate cram rhymes'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAccount}
                  className="px-3 py-1.5 rounded-xl text-[11px] font-bold bg-rose-500 text-white hover:bg-rose-400 transition shrink-0"
                >
                  Sign in for cram rhymes
                </button>
              )}
            </div>

            {aiRhymesBusy && (
              <p className="flex items-center gap-2 text-[11px] text-slate-400">
                <span className="h-3 w-3 animate-spin rounded-full border-2 border-slate-700 border-t-rose-400" />
                The cram teacher is writing memory lines. This usually takes 10–30 seconds.
              </p>
            )}

            {aiRhymesError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-200">
                {aiRhymesError}
              </div>
            )}

            {hasRhymes && !aiRhymesBusy && (
              <div className="space-y-4">
                {(lesson.rhymes || []).map((rhyme, index) => {
                  const expanded = Boolean(cramExpanded[index])
                  const lines = Array.isArray(rhyme.lines) ? rhyme.lines : []
                  return (
                    <div
                      key={rhyme.title || index}
                      className="rounded-xl border border-rose-500/25 bg-rose-500/5"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setCramExpanded((previous) => ({ ...previous, [index]: !previous[index] }))
                        }
                        className="w-full flex items-center justify-between gap-2 p-4 text-left"
                      >
                        <span className="text-xs font-bold text-rose-200">
                          🎤 {rhyme.title || `Cram hook ${index + 1}`}
                        </span>
                        <span className="text-[11px] font-bold text-rose-300 shrink-0">
                          {expanded ? '−' : '+'}
                        </span>
                      </button>

                      {expanded && lines.length > 0 && (
                        <ol className="p-4 pt-0 space-y-2">
                          {lines.map((line, lineIndex) => (
                            <li
                              key={lineIndex}
                              className="text-xs text-slate-200 leading-relaxed marker:text-rose-400"
                            >
                              {line}
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  )
                })}

                <p className="text-[10px] text-rose-300/70 flex items-start gap-1.5">
                  <IconAlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />
                  Verbalised memory hooks for JAMB-style cram — say them out loud, test yourself
                  against the syllabus. These are practice tools, not real past questions.
                </p>
              </div>
            )}
          </div>

          {/* AI practice drill — authenticated generation with moderation */}
          <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/5 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2">
                <div className="p-1.5 rounded-lg bg-indigo-500/15 text-indigo-300 shrink-0">
                  <IconBrain className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                    AI Practice Drill · Hard JAMB Band
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Fresh multi-step items written and independently moderated by the AI.
                  </p>
                </div>
              </div>

              {authUser ? (
                <button
                  type="button"
                  onClick={runAiQuestions}
                  disabled={aiQuestionsBusy}
                  className="px-3 py-1.5 rounded-xl text-[11px] font-bold bg-indigo-500 text-white hover:bg-indigo-400 disabled:opacity-60 transition shrink-0"
                >
                  {aiQuestionsBusy
                    ? 'Writing & moderating…'
                    : aiQuestions
                    ? 'New AI drill'
                    : 'Generate 6 hard questions'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAccount}
                  className="px-3 py-1.5 rounded-xl text-[11px] font-bold bg-indigo-500 text-white hover:bg-indigo-400 transition shrink-0"
                >
                  Sign in for AI practice
                </button>
              )}
            </div>

            {aiQuestionsBusy && (
              <p className="flex items-center gap-2 text-[11px] text-slate-400">
                <span className="h-3 w-3 animate-spin rounded-full border-2 border-slate-700 border-t-indigo-400" />
                The setter writes each item, then a moderator re-solves it. Wrong keys are discarded.
              </p>
            )}

            {aiQuestionsError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-200">
                {aiQuestionsError}
              </div>
            )}

            {aiQuestions && !aiQuestionsBusy && (
              <div className="space-y-4">
                <p className="text-[10px] text-slate-500">
                  Requested {aiQuestions.requested ?? 6} · accepted{' '}
                  {aiQuestions.questions?.length || 0} · rejected by moderation{' '}
                  {aiQuestions.rejected || 0}
                  {aiQuestions.model ? ` · ${aiQuestions.model}` : ''}
                </p>

                {(aiQuestions.questions || []).map((question, index) => {
                  const selected = aiAnswers[index]
                  const options = [
                    ['A', question.optionA],
                    ['B', question.optionB],
                    ['C', question.optionC],
                    ['D', question.optionD],
                  ]
                  return (
                    <div
                      key={question.id || index}
                      className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3"
                    >
                      <div className="flex items-start gap-2">
                        <span className="text-[10px] font-black text-indigo-300 mt-0.5">
                          Q{index + 1}
                        </span>
                        <p className="text-xs sm:text-sm font-semibold text-slate-200">
                          {question.question}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {options.map(([letter, text]) => {
                          const isSelected = selected === letter
                          const isCorrect = question.correctOption === letter
                          const revealed = Boolean(selected)
                          return (
                            <button
                              key={letter}
                              type="button"
                              disabled={revealed}
                              onClick={() =>
                                setAiAnswers((previous) => ({
                                  ...previous,
                                  [index]: letter,
                                }))
                              }
                              className={`p-2.5 rounded-lg border text-left text-[11px] transition ${
                                revealed && isCorrect
                                  ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200 font-bold'
                                  : revealed && isSelected
                                  ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                                  : 'border-slate-800 text-slate-300 hover:border-slate-600'
                              }`}
                            >
                              <span className="font-bold mr-1.5">{letter}.</span>
                              {text}
                            </button>
                          )
                        })}
                      </div>

                      {selected && (
                        <div className="rounded-lg bg-slate-900 border border-slate-800 p-3 space-y-1">
                          <p
                            className={`text-[11px] font-bold ${
                              selected === question.correctOption
                                ? 'text-emerald-400'
                                : 'text-rose-400'
                            }`}
                          >
                            {selected === question.correctOption
                              ? 'Correct'
                              : `Incorrect — answer is ${question.correctOption}`}
                          </p>
                          <p className="text-[11px] text-slate-400 leading-relaxed">
                            {question.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  )
                })}

                {Object.keys(aiAnswers).length === (aiQuestions.questions || []).length &&
                  aiQuestions.questions?.length > 0 && (
                    <p className="text-xs font-bold text-slate-200">
                      Drill score:{' '}
                      {aiQuestions.questions.filter(
                        (question, index) => aiAnswers[index] === question.correctOption,
                      ).length}{' '}
                      / {aiQuestions.questions.length}
                    </p>
                  )}

                <p className="text-[10px] text-slate-500 flex items-start gap-1.5">
                  <IconAlertTriangle className="w-3 h-3 shrink-0 mt-0.5 text-amber-400" />
                  AI items are saved as unverified for moderation and are not used in official
                  CBT mocks. Check the explanation against your textbook.
                </p>
              </div>
            )}
          </div>

          {/* Verified Learning Resources */}
          {lesson.resources && lesson.resources.length > 0 && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Verified External Learning Resources
              </h3>
              <div className="space-y-2">
                {lesson.resources.map((res, rIdx) => (
                  <a
                    key={rIdx}
                    href={res.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3 rounded-xl border border-slate-800 bg-slate-950 flex items-center justify-between hover:border-emerald-500/40 hover:bg-slate-900 transition group"
                  >
                    <div>
                      <h4 className="text-xs font-bold text-slate-200 group-hover:text-emerald-400 transition">
                        {res.title}
                      </h4>
                      <span className="text-[10px] text-slate-500">{res.source} · Verified URL</span>
                    </div>
                    <span className="text-xs text-slate-500 group-hover:text-emerald-400 font-bold">
                      Open ↗
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Action: Update Mastery Status */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-slate-200 block">
                Finished studying this lesson?
              </span>
              <span className="text-[11px] text-slate-400">
                Update your status to reflect your understanding in your study plan.
              </span>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStatus(topic.id, 'learnt')}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition"
              >
                Mark as Learnt ✓
              </button>
              <button
                type="button"
                onClick={() => setStatus(topic.id, 'needs_work')}
                className="px-3 py-2 rounded-xl text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 transition"
              >
                Need More Practice
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
