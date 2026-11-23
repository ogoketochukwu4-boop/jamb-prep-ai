// Validates the local question bank before it is shipped or seeded.
// Run: node scripts/validate-question-bank.mjs
import { QUESTION_BANK } from '../src/data/questionBank.js'
import { FULL_TOPIC_MAP, FULL_TOPICS } from '../src/data/fullSyllabus.js'

const errors = []
const ids = new Set()
const perTopic = new Map(FULL_TOPICS.map((topic) => [topic.id, 0]))
const perSubject = new Map()

for (const [index, question] of QUESTION_BANK.entries()) {
  const label = question.id || `index ${index}`
  const fail = (message) => errors.push(`${label}: ${message}`)

  if (!question.id) fail('missing id')
  if (ids.has(question.id)) fail('duplicate id')
  ids.add(question.id)

  const topic = FULL_TOPIC_MAP[question.topicId]
  if (!topic) {
    fail(`unknown topicId "${question.topicId}"`)
  } else if (topic.subjectId !== question.subjectId) {
    fail(`subjectId "${question.subjectId}" does not match topic ${question.topicId} (${topic.subjectId})`)
  }

  if (typeof question.question !== 'string' || !question.question.trim()) fail('empty question')
  if (!['A', 'B', 'C', 'D'].includes(question.correctOption)) fail('invalid correctOption')
  if (typeof question.explanation !== 'string' || !question.explanation.trim()) fail('empty explanation')

  const options = [question.optionA, question.optionB, question.optionC, question.optionD]
  if (options.some((option) => typeof option !== 'string' || !option.trim())) fail('missing option')
  if (new Set(options.map((option) => String(option).trim().toLowerCase())).size !== 4) {
    fail('duplicate options')
  }

  if (perTopic.has(question.topicId)) perTopic.set(question.topicId, perTopic.get(question.topicId) + 1)
  perSubject.set(question.subjectId, (perSubject.get(question.subjectId) || 0) + 1)
}

const thinTopics = [...perTopic.entries()].filter(([, count]) => count < 2)
for (const [topicId, count] of thinTopics) {
  errors.push(`${topicId}: only ${count} question(s); expected at least 2`)
}

if (errors.length > 0) {
  console.error(`Question bank validation failed with ${errors.length} error(s):`)
  for (const error of errors.slice(0, 50)) console.error(`- ${error}`)
  if (errors.length > 50) console.error(`...and ${errors.length - 50} more`)
  process.exit(1)
}

console.log(`Question bank valid: ${QUESTION_BANK.length} questions, ${ids.size} unique IDs.`)
console.log(`Coverage: ${perTopic.size} topics; minimum ${Math.min(...perTopic.values())} question(s) per topic.`)
console.log(
  `By subject: ${[...perSubject.entries()]
    .map(([subject, count]) => `${subject}=${count}`)
    .join(', ')}.`,
)
console.log(
  `By difficulty: ${['easy', 'medium', 'hard']
    .map((level) => `${level}=${QUESTION_BANK.filter((question) => question.difficulty === level).length}`)
    .join(', ')}.`,
)
