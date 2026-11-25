// Examination rules kept in one configurable place.
//
// UTME format: Use of English (60 questions) + three electives (40 each),
// 180 questions in 120 minutes. Only verified official questions may be used
// for a full mock; practice-bank questions are a separate, clearly labelled
// drill. Nothing here invents an exam year.

export const UTME_FULL_MOCK = {
  id: 'full_utme',
  label: 'Full UTME mock',
  description: 'English + your three electives, official question distribution.',
  durationMinutes: 120,
  quotas: { english: 60, default: 40 },
  totalQuestions: 180,
  verifiedOnly: true,
}

export const DRILL_DURATIONS = [15, 30, 60]

export const DRILL_QUESTION_COUNTS = {
  15: 10,
  30: 20,
  60: 40,
}

export function quotaForSubject(spec, subjectId) {
  return spec?.quotas?.[subjectId] ?? spec?.quotas?.default ?? 40
}

export function isOfficialQuestion(question) {
  return question?.sourceType === 'official_past_question'
}

export function isPracticeQuestion(question) {
  return question?.sourceType === 'ai_generated'
}

export function filterQuestions(
  questions = [],
  { subjectIds = [], topicId = null, difficulty = null, verifiedOnly = false } = {},
) {
  const subjectSet = new Set(subjectIds)
  return questions.filter((question) => {
    if (subjectSet.size && !subjectSet.has(question.subjectId)) return false
    if (topicId && question.topicId !== topicId) return false
    if (difficulty && question.difficulty !== difficulty) return false
    if (verifiedOnly && !isOfficialQuestion(question)) return false
    return true
  })
}

export function examCoverage(spec, subjectIds, questions) {
  const rows = subjectIds.map((subjectId) => {
    const pool = filterQuestions(questions, {
      subjectIds: [subjectId],
      verifiedOnly: spec.verifiedOnly,
    })
    const required = quotaForSubject(spec, subjectId)
    return {
      subjectId,
      required,
      available: pool.length,
      shortfall: Math.max(0, required - pool.length),
    }
  })

  return {
    rows,
    required: rows.reduce((sum, row) => sum + row.required, 0),
    available: rows.reduce((sum, row) => sum + row.available, 0),
    shortfall: rows.reduce((sum, row) => sum + row.shortfall, 0),
  }
}
