import { useState, useMemo, useEffect } from 'react'
import { useStore } from '../state/useStore.jsx'
import { GET_SUBJECT_TOPICS, FULL_TOPIC_MAP } from '../data/fullSyllabus.js'
import { getLessonForTopic } from '../data/lessonsData.js'
import { normalizeTopicState, TOPIC_STATE_META } from '../lib/progress.js'
import {
  loadCloudResources,
  mergeResources,
  prefetchResources,
  resourceTypeLabel,
  staticResources,
} from '../lib/resources.js'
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

export default function TopicLearningCentre({ initialTopicId, onOpenAccount, onOpenPractice }) {
  const { activeSubjects, states, setStatus, authUser, recordAttempt } = useStore()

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
  const [cloudResources, setCloudResources] = useState([])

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
    setAiLesson(loadCachedLesson(topic.id, authUser?.id))
    setAiLessonError(null)
    setAiQuestions(null)
    setAiQuestionsError(null)
    setAiAnswers({})
    setQuizAnswers({})
  }, [topic.id, authUser?.id])

  // Reviewed resources from Supabase. The static generated layer is bundled, so
  // this effect only enriches the list — it never gates rendering.
  useEffect(() => {
    let cancelled = false
    setCloudResources([])
    loadCloudResources(topic.id)
      .then((rows) => {
        if (!cancelled) setCloudResources(rows)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [topic.id])

  const localLesson = useMemo(() => getLessonForTopic(topic), [topic])
  const lesson = aiLesson ? normalizeAiLesson(aiLesson) : localLesson
  const resources = useMemo(
    () =>
      mergeResources({
        curated: lesson?.resources || [],
        cloud: cloudResources,
        generated: staticResources(topic.id),
      }),
    [lesson, cloudResources, topic.id],
  )
  const hasRhymes = Boolean(lesson?.rhymes?.length)
  const topicState = normalizeTopicState(topic.id, states[topic.id])
  const isUsingAiLesson = Boolean(aiLesson)
  const isPlaceholder = Boolean(localLesson?.isPlaceholder) && !isUsingAiLesson
  const prerequisiteTopics = (topic.prerequisites || [])
    .map((id) => FULL_TOPIC_MAP[id])
    .filter(Boolean)
  const relatedTopics = useMemo(
    () =>
      GET_SUBJECT_TOPICS(topic.subjectId)
        .filter(
          (candidate) =>
            candidate.id !== topic.id &&
            candidate.sectionId === topic.sectionId &&
            !(topic.prerequisites || []).includes(candidate.id),
        )
        .slice(0, 3),
    [topic],
  )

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
      saveCachedLesson(topic.id, result.lesson, authUser?.id)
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
      saveCachedLesson(topic.id, result.lesson, authUser?.id)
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

  const statusLabel = TOPIC_STATE_META[topicState.status].label
  const statusTone =
    topicState.status === 'mastered'
      ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-200'
      : topicState.status === 'needs_review'
      ? 'border-amber-400/25 bg-amber-400/10 text-amber-200'
      : topicState.status === 'learning'
      ? 'border-sky-400/25 bg-sky-400/10 text-sky-200'
      : 'border-white/10 bg-white/[0.04] text-slate-400'

  return (
    <div className="screen">
      {/* Header bar */}
      <div className="screen-header">
        <div>
          <div className="eyebrow mb-2 border-[#a7c4b4]/20 bg-[#a7c4b4]/10 text-[#b6d1c2]">
            <IconGraduationCap className="h-3.5 w-3.5" />
            Learn
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-100 sm:text-2xl">
            Lessons & worked examples
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-400">
            Study one topic at a time, then prove it with practice. Reading alone never counts as
            mastery.
          </p>
        </div>

        {/* Current status pill */}
        <div className="flex items-center gap-2 self-start">
          <span className="text-xs text-slate-500">Status</span>
          <span className={`rounded-xl border px-2.5 py-1 text-xs font-medium ${statusTone}`}>
            {statusLabel}
          </span>
        </div>
      </div>

      {/* Subject Tabs */}
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto rounded-xl border border-white/[0.06] bg-white/[0.025] p-1.5">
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
              className={`flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-white/[0.09] font-semibold text-slate-100'
                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${s.dot}`} />
              <span>{s.name}</span>
            </button>
          )
        })}
      </div>

      {/* Main Layout: Topic Sidebar + Lesson Main Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        {/* Left Topic Selector List */}
        <aside className="h-fit max-h-[60vh] overflow-y-auto rounded-2xl border border-white/[0.07] bg-white/[0.025] p-2.5 lg:sticky lg:top-24 lg:max-h-[calc(100vh-8rem)]">
          <div className="flex items-center justify-between px-2 py-1.5">
            <span className="section-label">
              {effectiveSubject?.name} Topics
            </span>
            <span className="text-xs text-slate-500">{effectiveSubjectTopics.length}</span>
          </div>

          <div className="space-y-0.5">
            {effectiveSubjectTopics.map((t) => {
              const isSelected = t.id === topic.id
              const st = normalizeTopicState(t.id, states[t.id]).status

              return (
                <button
                  key={t.id}
                  type="button"
                  onPointerDown={() => prefetchResources(t.id)}
                  onClick={() => {
                    setSelectedTopicId(t.id)
                    setQuizAnswers({})
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-[13px] leading-snug transition-colors ${
                    isSelected
                      ? 'bg-white/[0.07] font-medium text-slate-100 ring-1 ring-inset ring-white/[0.08]'
                      : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                  }`}
                >
                  <span className="mr-1 min-w-0 truncate">
                    <span className="mr-1.5 font-mono text-xs text-slate-500">{t.id}</span>
                    {t.title}
                  </span>
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      TOPIC_STATE_META[st].dotClass
                    }`}
                  />
                </button>
              )
            })}
          </div>
        </aside>

        {/* Right Lesson Body */}
        <div className="min-w-0 space-y-5 sm:space-y-6">
          {/* Lesson Hero Banner */}
          <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${effectiveSubject?.badge}`}>
                {effectiveSubject?.name}
              </span>
              <span className="text-xs font-mono font-bold tracking-wide text-slate-500">{topic.id}</span>
            </div>

            <h2 className="mt-3 text-xl font-semibold tracking-tight text-slate-100 sm:text-2xl">
              {lesson.title}
            </h2>

            <p className="mt-3 rounded-xl border border-white/[0.06] bg-[#0e1319]/70 p-4 text-sm leading-relaxed text-slate-300 sm:p-5">
              {lesson.introduction}
            </p>

            {isPlaceholder && (
              <div className="mt-3 space-y-3 rounded-xl border border-amber-400/20 bg-amber-400/[0.05] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-amber-200/90">
                  What this page can honestly show
                </p>
                {lesson.scope && (
                  <p className="text-sm leading-relaxed text-slate-300">{lesson.scope}</p>
                )}
                {lesson.objectives?.length > 0 && (
                  <ul className="space-y-1.5 text-sm text-slate-300">
                    {lesson.objectives.map((objective, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-amber-300/70" />
                        <span>{objective}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="text-xs leading-relaxed text-slate-500">
                  No definitions, worked examples, or answer keys are shown here because they have
                  not been authored for this topic yet. Generate an AI lesson above, or practise the
                  questions that already exist.
                </p>
              </div>
            )}

            {prerequisiteTopics.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-500">Builds on</span>
                {prerequisiteTopics.map((prerequisite) => {
                  const prerequisiteState = normalizeTopicState(
                    prerequisite.id,
                    states[prerequisite.id],
                  )
                  return (
                    <button
                      key={prerequisite.id}
                      type="button"
                      onClick={() => setSelectedTopicId(prerequisite.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-slate-300 transition hover:border-white/20 hover:bg-white/[0.06]"
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          TOPIC_STATE_META[prerequisiteState.status].dotClass
                        }`}
                      />
                      {prerequisite.title}
                    </button>
                  )
                })}
              </div>
            )}

            <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`rounded-md px-2 py-0.5 font-medium ${
                    isUsingAiLesson
                      ? 'border border-[#a7c4b4]/20 bg-[#a7c4b4]/10 text-[#b6d1c2]'
                      : isPlaceholder
                      ? 'border border-amber-400/20 bg-amber-400/10 text-amber-200'
                      : 'bg-white/[0.05] text-slate-400'
                  }`}
                >
                  {isUsingAiLesson
                    ? 'AI-assisted lesson'
                    : isPlaceholder
                    ? 'Syllabus outline only'
                    : 'Curated lesson'}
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
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#a7c4b4] px-3 py-2 text-xs font-semibold text-[#0f1a16] transition hover:bg-[#b6d1c2] disabled:opacity-55"
                  >
                    <IconBrain className="h-3.5 w-3.5" />
                    {aiLessonBusy
                      ? 'Writing lesson…'
                      : isUsingAiLesson
                      ? 'Regenerate lesson'
                      : 'Generate AI lesson'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenAccount}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#a7c4b4] px-3 py-2 text-xs font-semibold text-[#0f1a16] transition hover:bg-[#b6d1c2]"
                  >
                    <IconBrain className="h-3.5 w-3.5" />
                    Sign in for AI lesson
                  </button>
                )}
                {isUsingAiLesson && (
                  <button
                    type="button"
                    onClick={() => setAiLesson(null)}
                    className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/[0.06]"
                  >
                    Use curated
                  </button>
                )}
              </div>
            </div>

            {aiLessonBusy && (
              <p className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-700 border-t-[#a7c4b4]" />
                Building a syllabus-aligned lesson. This usually takes 15–40 seconds.
              </p>
            )}

            {aiLessonError && (
              <div className="mt-3 rounded-xl border border-rose-400/25 bg-rose-400/10 px-3 py-2 text-xs text-rose-200">
                {aiLessonError}
              </div>
            )}
          </section>

          {/* Key Definitions Cards */}
          {lesson.keyDefinitions && lesson.keyDefinitions.length > 0 && (
            <section className="space-y-3">
              <h3 className="section-label">Core definitions & principles</h3>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {lesson.keyDefinitions.map((def, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-4"
                  >
                    <h4 className="text-sm font-semibold text-[#b6d1c2]">{def.term}</h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{def.definition}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Formulas / Rules Card */}
          {lesson.formulasOrRules && lesson.formulasOrRules.length > 0 && (
            <section className="space-y-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
              <h3 className="section-label">Key formulas & working rules</h3>
              <div className="space-y-2">
                {lesson.formulasOrRules.map((rule, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-white/[0.06] bg-[#0e1319]/70 p-3.5 font-mono text-xs leading-relaxed text-slate-200 sm:text-sm"
                  >
                    {rule}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Step-by-Step Worked Examples */}
          {lesson.workedExamples && lesson.workedExamples.length > 0 && (
            <section className="space-y-3">
              <h3 className="section-label">Worked UTME examples</h3>
              {lesson.workedExamples.map((ex, i) => (
                <div
                  key={i}
                  className="space-y-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="shrink-0 rounded-md bg-white/[0.06] px-2 py-0.5 text-xs font-semibold text-slate-300">
                      Example {i + 1}
                    </span>
                    <p className="text-sm font-medium leading-relaxed text-slate-200">{ex.question}</p>
                  </div>

                  {ex.options && ex.options.length > 0 && (
                    <div className="grid grid-cols-1 gap-1.5 pl-0.5 text-sm text-slate-400 sm:grid-cols-2">
                      {ex.options.map((opt, oIdx) => (
                        <span key={oIdx}>{opt}</span>
                      ))}
                    </div>
                  )}

                  <div className="space-y-2 rounded-xl border border-white/[0.06] bg-[#0e1319]/70 p-4">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300/90">
                      <IconCheckCircle className="h-4 w-4" />
                      <span>Answer: option {ex.correctAnswer}</span>
                    </div>
                    <pre className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
                      {ex.stepByStepSolution}
                    </pre>
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* Common Exam Pitfalls */}
          {lesson.commonMistakes && lesson.commonMistakes.length > 0 && (
            <section className="space-y-3 rounded-2xl border border-amber-300/15 bg-amber-300/[0.04] p-5">
              <div className="flex items-center gap-2 text-amber-200/90">
                <IconAlertTriangle className="h-4 w-4" />
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em]">
                  Common pitfalls & traps
                </h3>
              </div>
              <ul className="space-y-2 text-sm text-slate-300">
                {lesson.commonMistakes.map((mistake, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-amber-300/70" />
                    <span className="leading-relaxed">{mistake}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Interactive Knowledge Check */}
          {lesson.knowledgeCheck && lesson.knowledgeCheck.length > 0 && (
            <section className="space-y-5 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-100">Quick knowledge check</h3>
                <span className="text-xs text-slate-500">Test your understanding</span>
              </div>

              {lesson.knowledgeCheck.map((quiz, qIdx) => {
                const answer = quizAnswers[qIdx]
                const answered = Boolean(answer)
                return (
                  <div key={qIdx} className="space-y-3">
                    <p className="text-sm font-medium leading-relaxed text-slate-200">{quiz.question}</p>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {(quiz.options || []).map((opt, oIdx) => {
                        const letter = opt.charAt(0)
                        const isSelected = answer === letter
                        const isCorrect = letter === quiz.correct

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={answered}
                            onClick={() => {
                              setQuizAnswers((previous) => ({ ...previous, [qIdx]: letter }))
                              recordAttempt({
                                id: `lesson-${topic.id}-${qIdx}-${Date.now()}`,
                                topicId: topic.id,
                                subjectId: topic.subjectId,
                                questionId: `lesson-${topic.id}-${qIdx}`,
                                selectedOption: letter,
                                correctOption: quiz.correct,
                                correct: letter === quiz.correct,
                                source: 'lesson_check',
                                answeredAt: Date.now(),
                              })
                            }}
                            className={`flex items-center justify-between gap-2 rounded-xl border p-3.5 text-left text-sm transition ${
                              answered
                                ? isCorrect
                                  ? 'border-emerald-400/35 bg-emerald-400/10 font-medium text-emerald-200'
                                  : isSelected
                                  ? 'border-rose-400/35 bg-rose-400/10 font-medium text-rose-200'
                                  : 'border-white/[0.05] bg-white/[0.02] text-slate-500'
                                : 'border-white/[0.08] bg-white/[0.02] text-slate-300 hover:border-white/20 hover:bg-white/[0.05]'
                            }`}
                          >
                            <span>{opt}</span>
                            {answered && isCorrect && (
                              <IconCheck className="h-4 w-4 shrink-0 text-emerald-300" />
                            )}
                          </button>
                        )
                      })}
                    </div>

                    {answered && (
                      <div className="space-y-1 rounded-xl border border-white/[0.07] bg-[#0e1319]/70 p-3.5 text-sm">
                        <p
                          className={`font-semibold ${
                            answer === quiz.correct ? 'text-emerald-300' : 'text-rose-300'
                          }`}
                        >
                          {answer === quiz.correct ? 'Correct' : 'Incorrect'}
                        </p>
                        <p className="leading-relaxed text-slate-400">{quiz.explanation}</p>
                      </div>
                    )}
                  </div>
                )
              })}
            </section>
          )}

          {/* Quick Cram — Rhymes & Mnemonics */}
          <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-start gap-2.5">
                <div className="shrink-0 rounded-lg border border-[#a7c4b4]/20 bg-[#a7c4b4]/10 p-1.5 text-[#b6d1c2]">
                  <IconBookOpen className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-100">Cram rhymes & mnemonics</h3>
                  <p className="mt-0.5 text-sm leading-relaxed text-slate-400">
                    Short, repeatable memory hooks — say them aloud while you review.
                  </p>
                </div>
              </div>

              {authUser ? (
                <button
                  type="button"
                  onClick={runAiRhymes}
                  disabled={aiRhymesBusy}
                  className="shrink-0 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-white/20 hover:bg-white/[0.07] disabled:opacity-55"
                >
                  {aiRhymesBusy ? 'Writing rhymes…' : 'Generate rhymes'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAccount}
                  className="shrink-0 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-white/20 hover:bg-white/[0.07]"
                >
                  Sign in for rhymes
                </button>
              )}
            </div>

            {aiRhymesBusy && (
              <p className="flex items-center gap-2 text-xs text-slate-400">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-700 border-t-[#a7c4b4]" />
                Writing memory lines. This usually takes 10–30 seconds.
              </p>
            )}

            {aiRhymesError && (
              <div className="rounded-xl border border-rose-400/25 bg-rose-400/10 px-3 py-2 text-xs text-rose-200">
                {aiRhymesError}
              </div>
            )}

            {hasRhymes && !aiRhymesBusy && (
              <div className="space-y-3">
                {(lesson.rhymes || []).map((rhyme, index) => {
                  const expanded = Boolean(cramExpanded[index])
                  const lines = Array.isArray(rhyme.lines) ? rhyme.lines : []
                  return (
                    <div
                      key={rhyme.title || index}
                      className="rounded-xl border border-white/[0.07] bg-white/[0.02]"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setCramExpanded((previous) => ({ ...previous, [index]: !previous[index] }))
                        }
                        className="flex w-full items-center justify-between gap-2 p-4 text-left"
                      >
                        <span className="text-sm font-medium text-slate-200">
                          {rhyme.title || `Memory hook ${index + 1}`}
                        </span>
                        <span className="shrink-0 text-sm text-slate-500">
                          {expanded ? '−' : '+'}
                        </span>
                      </button>

                      {expanded && lines.length > 0 && (
                        <ol className="list-decimal space-y-2 p-4 pt-0 pl-8 text-sm text-slate-300">
                          {lines.map((line, lineIndex) => (
                            <li key={lineIndex} className="leading-relaxed marker:text-slate-500">
                              {line}
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  )
                })}

                <p className="flex items-start gap-1.5 text-xs leading-relaxed text-slate-500">
                  <IconAlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  These are practice aids, not real past questions. Verify against your syllabus and
                  textbook.
                </p>
              </div>
            )}
          </section>

          {/* AI practice drill */}
          <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-start gap-2.5">
                <div className="shrink-0 rounded-lg border border-white/10 bg-white/[0.05] p-1.5 text-slate-300">
                  <IconBrain className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-100">AI practice drill</h3>
                  <p className="mt-0.5 text-sm leading-relaxed text-slate-400">
                    Fresh hard-band questions, written and moderated by the AI.
                  </p>
                </div>
              </div>

              {authUser ? (
                <button
                  type="button"
                  onClick={runAiQuestions}
                  disabled={aiQuestionsBusy}
                  className="shrink-0 rounded-xl bg-[#a7c4b4] px-3 py-2 text-xs font-semibold text-[#0f1a16] transition hover:bg-[#b6d1c2] disabled:opacity-55"
                >
                  {aiQuestionsBusy
                    ? 'Writing & moderating…'
                    : aiQuestions
                    ? 'New drill'
                    : 'Generate 6 questions'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAccount}
                  className="shrink-0 rounded-xl bg-[#a7c4b4] px-3 py-2 text-xs font-semibold text-[#0f1a16] transition hover:bg-[#b6d1c2]"
                >
                  Sign in to practise
                </button>
              )}
            </div>

            {aiQuestionsBusy && (
              <p className="flex items-center gap-2 text-xs text-slate-400">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-700 border-t-[#a7c4b4]" />
                Writing each item, then re-solving it to check the answer key.
              </p>
            )}

            {aiQuestionsError && (
              <div className="rounded-xl border border-rose-400/25 bg-rose-400/10 px-3 py-2 text-xs text-rose-200">
                {aiQuestionsError}
              </div>
            )}

            {aiQuestions && !aiQuestionsBusy && (
              <div className="space-y-4">
                <p className="text-xs text-slate-500">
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
                      className="space-y-3 rounded-xl border border-white/[0.07] bg-[#0e1319]/70 p-4"
                    >
                      <div className="flex items-start gap-2">
                        <span className="mt-0.5 text-xs font-semibold text-slate-500">
                          Q{index + 1}
                        </span>
                        <p className="text-sm font-medium leading-relaxed text-slate-200">
                          {question.question}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {options.map(([letter, text]) => {
                          const isSelected = selected === letter
                          const isCorrect = question.correctOption === letter
                          const revealed = Boolean(selected)
                          return (
                            <button
                              key={letter}
                              type="button"
                              disabled={revealed}
                              onClick={() => {
                                setAiAnswers((previous) => ({
                                  ...previous,
                                  [index]: letter,
                                }))
                                recordAttempt({
                                  id: `ai-${topic.id}-${question.id || index}-${Date.now()}`,
                                  topicId: topic.id,
                                  subjectId: topic.subjectId,
                                  questionId: question.id || `ai-${topic.id}-${index}`,
                                  selectedOption: letter,
                                  correctOption: question.correctOption,
                                  correct: letter === question.correctOption,
                                  source: 'ai_drill',
                                  answeredAt: Date.now(),
                                })
                              }}
                              className={`rounded-lg border p-2.5 text-left text-sm transition ${
                                revealed && isCorrect
                                  ? 'border-emerald-400/35 bg-emerald-400/10 font-medium text-emerald-200'
                                  : revealed && isSelected
                                  ? 'border-rose-400/35 bg-rose-400/10 text-rose-200'
                                  : 'border-white/[0.08] text-slate-300 hover:border-white/20'
                              }`}
                            >
                              <span className="mr-1.5 font-semibold text-slate-400">{letter}.</span>
                              {text}
                            </button>
                          )
                        })}
                      </div>

                      {selected && (
                        <div className="space-y-1 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3">
                          <p
                            className={`text-xs font-semibold ${
                              selected === question.correctOption
                                ? 'text-emerald-300'
                                : 'text-rose-300'
                            }`}
                          >
                            {selected === question.correctOption
                              ? 'Correct'
                              : `Incorrect — answer is ${question.correctOption}`}
                          </p>
                          <p className="text-sm leading-relaxed text-slate-400">
                            {question.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  )
                })}

                {Object.keys(aiAnswers).length === (aiQuestions.questions || []).length &&
                  aiQuestions.questions?.length > 0 && (
                    <p className="text-sm font-medium text-slate-200">
                      Drill score:{' '}
                      {aiQuestions.questions.filter(
                        (question, index) => aiAnswers[index] === question.correctOption,
                      ).length}{' '}
                      / {aiQuestions.questions.length}
                    </p>
                  )}

                <p className="flex items-start gap-1.5 text-xs leading-relaxed text-slate-500">
                  <IconAlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  AI items are saved as unverified and are not used in official CBT mocks. Check the
                  explanation against your textbook.
                </p>
              </div>
            )}
          </section>

          {/* Verified Learning Resources */}
          {resources.length > 0 && (
            <section className="space-y-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="section-label">Verified learning resources</h3>
                <span className="text-xs text-slate-500">{resources.length} links</span>
              </div>
              <div className="space-y-2">
                {resources.map((res) => (
                  <a
                    key={res.id || res.url}
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5 transition hover:border-white/20 hover:bg-white/[0.04]"
                  >
                    <div className="min-w-0">
                      <h4 className="truncate text-sm font-medium text-slate-200 transition group-hover:text-[#cfe3d8]">
                        {res.title}
                      </h4>
                      <span className="text-xs text-slate-500">
                        {res.provider || res.source || 'External'} ·{' '}
                        {resourceTypeLabel(res.type)}
                        {res.durationMinutes ? ` · ${res.durationMinutes} min` : ''}
                      </span>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-slate-500 transition group-hover:text-slate-300">
                      {res.layer === 'generated' ? 'Search ↗' : 'Open ↗'}
                    </span>
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Bottom Action: Update Mastery Status */}
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 sm:flex-row sm:items-center sm:p-5">
            <div>
              <span className="block text-sm font-medium text-slate-200">
                Finished reading this topic?
              </span>
              <span className="text-sm text-slate-500">
                Self-report only moves you to Learning. Mastery needs practice evidence.
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {onOpenPractice && (
                <button
                  type="button"
                  onClick={() => onOpenPractice(topic.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#a7c4b4] px-4 py-2.5 text-sm font-semibold text-[#0f1a16] transition hover:bg-[#b6d1c2]"
                >
                  <IconTarget className="h-4 w-4" />
                  Practise this topic
                </button>
              )}
              <button
                type="button"
                onClick={() => setStatus(topic.id, 'learnt')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm font-medium text-slate-200 transition hover:border-white/20 hover:bg-white/[0.07]"
              >
                <IconCheck className="h-4 w-4" />
                Mark studied
              </button>
              <button
                type="button"
                onClick={() => setStatus(topic.id, 'needs_work')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/25 bg-amber-400/10 px-3.5 py-2.5 text-sm font-medium text-amber-200 transition hover:bg-amber-400/15"
              >
                <IconTarget className="h-4 w-4" />
                Need more review
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
