import { useState, useMemo } from 'react'
import { useStore } from '../state/useStore.jsx'
import { GET_SUBJECT_TOPICS, FULL_TOPIC_MAP } from '../data/fullSyllabus.js'
import { getLessonForTopic } from '../data/lessonsData.js'
import {
  IconGraduationCap,
  IconCheck,
  IconCheckCircle,
  IconAlertTriangle,
  IconBookOpen,
  IconTarget,
  IconChevronRight,
} from '../components/Icons.jsx'

export default function TopicLearningCentre({ initialTopicId }) {
  const { activeSubjects, states, setStatus } = useStore()
  
  const [selectedSubjectId, setSelectedSubjectId] = useState(activeSubjects[0]?.id || 'english')
  const currentSubject = activeSubjects.find((s) => s.id === selectedSubjectId) || activeSubjects[0]
  const subjectTopics = useMemo(() => GET_SUBJECT_TOPICS(currentSubject?.id), [currentSubject?.id])

  const [selectedTopicId, setSelectedTopicId] = useState(
    initialTopicId || subjectTopics[0]?.id || 'E12'
  )
  const [quizAnswer, setQuizAnswer] = useState(null)
  const [showExplanation, setShowExplanation] = useState(false)

  // Selected topic object
  const topic = FULL_TOPIC_MAP[selectedTopicId] || subjectTopics[0] || {
    id: 'E12',
    title: 'Grammar — Mood, Tense & Concord',
    subjectId: 'english',
    scope: 'Concord and agreement rules',
  }

  const lesson = useMemo(() => getLessonForTopic(topic), [topic])
  const topicStatus = states[topic.id]?.status || 'untriaged'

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
          const isActive = s.id === currentSubject?.id
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSelectedSubjectId(s.id)
                const firstT = GET_SUBJECT_TOPICS(s.id)[0]
                if (firstT) {
                  setSelectedTopicId(firstT.id)
                  setQuizAnswer(null)
                  setShowExplanation(false)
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
            {currentSubject?.name} Topics
          </span>
          {subjectTopics.map((t) => {
            const isSelected = t.id === topic.id
            const st = states[t.id]?.status || 'untriaged'

            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setSelectedTopicId(t.id)
                  setQuizAnswer(null)
                  setShowExplanation(false)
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
              <span className={`text-xs font-bold px-2 py-0.5 rounded ${currentSubject?.badge}`}>
                {currentSubject?.name}
              </span>
              <span className="text-xs font-mono font-bold text-slate-500">{topic.id}</span>
            </div>

            <h2 className="text-xl font-extrabold text-slate-100">{lesson.title}</h2>
            
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-950 p-4 rounded-xl border border-slate-800">
              {lesson.introduction}
            </p>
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

                  {ex.options && (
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

              {lesson.knowledgeCheck.map((quiz, qIdx) => (
                <div key={qIdx} className="space-y-3">
                  <p className="text-xs sm:text-sm font-bold text-slate-200">{quiz.question}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {quiz.options.map((opt, oIdx) => {
                      const letter = opt.charAt(0)
                      const isSelected = quizAnswer === letter
                      const isCorrect = letter === quiz.correct

                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => {
                            setQuizAnswer(letter)
                            setShowExplanation(true)
                          }}
                          className={`p-3 rounded-xl border text-left text-xs transition flex items-center justify-between ${
                            showExplanation
                              ? isCorrect
                                ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 font-bold'
                                : isSelected
                                ? 'bg-rose-500/20 border-rose-500/50 text-rose-300 font-bold'
                                : 'bg-slate-950 border-slate-800 text-slate-500'
                              : isSelected
                              ? 'bg-slate-800 border-slate-600 text-slate-200'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-900'
                          }`}
                        >
                          <span>{opt}</span>
                          {showExplanation && isCorrect && (
                            <IconCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                          )}
                        </button>
                      )
                    })}
                  </div>

                  {showExplanation && (
                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                      <p className="font-bold text-emerald-400">
                        {quizAnswer === quiz.correct ? '🎉 Correct!' : '❌ Incorrect'}
                      </p>
                      <p className="text-slate-400">{quiz.explanation}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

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
