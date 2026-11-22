// Generates Supabase seed SQL from the app's single source of truth.
// Run: npm run db:seed:generate
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { ALL_JAMB_SUBJECTS } from '../src/data/jambCatalogue.js'
import { FULL_SECTIONS, FULL_TOPICS } from '../src/data/fullSyllabus.js'
import { TOPIC_LESSONS } from '../src/data/lessonsData.js'
import { QUESTION_BANK } from '../src/data/questionBank.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')

const CATEGORY_MAP = {
  compulsory: 'compulsory',
  sciences: 'science',
  commercial: 'commercial',
  arts: 'arts',
  languages: 'language',
}

const q = (value) => {
  if (value === null || value === undefined) return 'null'
  return `'${String(value).replaceAll("'", "''")}'`
}

const json = (value) => `${q(JSON.stringify(value ?? []))}::jsonb`
const array = (values) => `array[${(values ?? []).map(q).join(', ')}]::text[]`
const sectionName = (id) => FULL_SECTIONS.find((s) => s.id === id)?.name || 'General'

function difficultyFor(minutes) {
  const weight = Math.round((minutes || 45) / 20)
  return Math.min(5, Math.max(1, weight)).toFixed(1)
}

function buildSubjects() {
  const rows = ALL_JAMB_SUBJECTS.map((s, index) => {
    const category = CATEGORY_MAP[s.category] || 'science'
    const count = s.questionCount ?? (s.id === 'english' ? 60 : 40)
    return `  (${q(s.id)}, ${q(s.short)}, ${q(s.name)}, ${q(category)}::public.subject_category, ${count}, ${q(s.accent || 'slate')}, ${q(s.description || '')}, true, ${index + 1})`
  })
  return `insert into public.jamb_subjects
  (id, code, name, category, default_question_count, color_token, description, is_active, order_index)
values
${rows.join(',\n')}
on conflict (id) do update set
  code = excluded.code,
  name = excluded.name,
  category = excluded.category,
  default_question_count = excluded.default_question_count,
  color_token = excluded.color_token,
  description = excluded.description,
  is_active = excluded.is_active,
  order_index = excluded.order_index;
`
}

function buildTopics() {
  const counters = new Map()
  const rows = FULL_TOPICS.map((t) => {
    const order = (counters.get(t.subjectId) || 0) + 1
    counters.set(t.subjectId, order)
    return `  (${q(t.id)}, ${q(t.subjectId)}, ${q(t.sectionId)}, ${q(sectionName(t.sectionId))}, ${q(t.title)}, ${order}, ${difficultyFor(t.estimatedMinutes)}, ${t.estimatedMinutes || 45}, ${q(t.scope || '')}, 2026)`
  })
  return `insert into public.syllabus_topics
  (id, subject_id, section_id, section_name, title, order_index, difficulty_weight, estimated_minutes, summary, syllabus_year)
values
${rows.join(',\n')}
on conflict (id) do update set
  subject_id = excluded.subject_id,
  section_id = excluded.section_id,
  section_name = excluded.section_name,
  title = excluded.title,
  order_index = excluded.order_index,
  difficulty_weight = excluded.difficulty_weight,
  estimated_minutes = excluded.estimated_minutes,
  summary = excluded.summary,
  syllabus_year = excluded.syllabus_year;
`
}

function buildObjectives() {
  const rows = []
  for (const topic of FULL_TOPICS) {
    ;(topic.objectives || []).forEach((objective, index) => {
      rows.push(
        `  (${q(topic.id)}, ${index + 1}, ${q(objective)})`,
      )
    })
  }
  return `insert into public.learning_objectives (topic_id, order_index, objective_text)
values
${rows.join(',\n')}
on conflict (topic_id, order_index) do update set objective_text = excluded.objective_text;
`
}

function buildPrerequisites() {
  const topicIds = new Set(FULL_TOPICS.map((t) => t.id))
  const rows = []
  for (const topic of FULL_TOPICS) {
    for (const prerequisite of topic.prerequisites || []) {
      if (!topicIds.has(prerequisite)) continue
      rows.push(`  (${q(topic.id)}, ${q(prerequisite)}, 'critical')`)
    }
  }
  if (rows.length === 0) return ''
  return `insert into public.topic_prerequisites (topic_id, prerequisite_topic_id, importance)
values
${rows.join(',\n')}
on conflict (topic_id, prerequisite_topic_id) do update set importance = excluded.importance;
`
}

function buildLessons() {
  const rows = Object.values(TOPIC_LESSONS).map((lesson) => {
    return `  (${q(lesson.topicId)}, ${q(lesson.title)}, ${q(lesson.introduction || '')}, ${json(lesson.keyDefinitions)}, ${json(lesson.formulasOrRules)}, ${json(lesson.workedExamples)}, ${json(lesson.commonMistakes)}, ${json(lesson.knowledgeCheck)}, ${json(lesson.resources)}, 'curated'::public.lesson_source, now())`
  })
  if (rows.length === 0) return ''
  return `insert into public.topic_lessons
  (topic_id, title, introduction, key_definitions, formulas, worked_examples, common_mistakes, knowledge_check, resources, source, generated_at)
values
${rows.join(',\n')}
on conflict (topic_id) do update set
  title = excluded.title,
  introduction = excluded.introduction,
  key_definitions = excluded.key_definitions,
  formulas = excluded.formulas,
  worked_examples = excluded.worked_examples,
  common_mistakes = excluded.common_mistakes,
  knowledge_check = excluded.knowledge_check,
  resources = excluded.resources,
  source = excluded.source,
  updated_at = now();
`
}

function buildQuestions() {
  const rows = QUESTION_BANK.map((question) => {
    const id = `md5('q:' || ${q(question.id)})::uuid`
    return `  (${id}, ${q(question.subjectId)}, ${q(question.topicId)}, ${q(question.question)}, ${q(question.optionA)}, ${q(question.optionB)}, ${q(question.optionC)}, ${q(question.optionD)}, ${q(question.correctOption)}::public.answer_option, ${q(question.explanation || '')}, ${q(question.difficulty || 'medium')}::public.question_difficulty, ${q(question.sourceType)}::public.question_source, ${question.examYear ?? 'null'}, 'verified'::public.verification_status, now())`
  })
  return `insert into public.question_bank
  (id, subject_id, topic_id, question_text, option_a, option_b, option_c, option_d,
   correct_option, explanation, difficulty, source_type, exam_year, verification_status, verified_at)
values
${rows.join(',\n')}
on conflict (id) do update set
  subject_id = excluded.subject_id,
  topic_id = excluded.topic_id,
  question_text = excluded.question_text,
  option_a = excluded.option_a,
  option_b = excluded.option_b,
  option_c = excluded.option_c,
  option_d = excluded.option_d,
  correct_option = excluded.correct_option,
  explanation = excluded.explanation,
  difficulty = excluded.difficulty,
  source_type = excluded.source_type,
  exam_year = excluded.exam_year,
  verification_status = excluded.verification_status;
`
}

const header = `-- AUTO-GENERATED by scripts/generate-supabase-seed.mjs
-- Source: src/data/{jambCatalogue,fullSyllabus,lessonsData,questionBank}.js
-- Syllabus edition: JAMB IBASS 2026 topic blocks (2027 syllabus not yet published).
-- Do not edit by hand; run: npm run db:seed:generate
`

const reference = `${header}
begin;
${buildSubjects()}
${buildTopics()}
${buildObjectives()}
${buildPrerequisites()}
${buildLessons()}
commit;
`

const questions = `${header}
begin;
${buildQuestions()}
commit;
`

const combined = `${header}
begin;
${buildSubjects()}
${buildTopics()}
${buildObjectives()}
${buildPrerequisites()}
${buildLessons()}
${buildQuestions()}
commit;
`

mkdirSync(resolve(root, 'supabase/seed'), { recursive: true })
writeFileSync(resolve(root, 'supabase/seed/001_reference.sql'), reference)
writeFileSync(resolve(root, 'supabase/seed/002_questions.sql'), questions)
writeFileSync(resolve(root, 'supabase/seed.sql'), combined)

console.log(
  `Generated seed: ${ALL_JAMB_SUBJECTS.length} subjects, ${FULL_TOPICS.length} topics, ` +
    `${Object.values(TOPIC_LESSONS).length} lessons, ${QUESTION_BANK.length} questions.`,
)
