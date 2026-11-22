import { generateJson } from '../_shared/ai.ts'
import { requireUser, serviceClient } from '../_shared/auth.ts'
import { errorResponse, handleOptions, HttpError, json, readJson } from '../_shared/http.ts'
import { lessonSchema, teachRequestSchema } from '../_shared/schemas.ts'
import { validateAi } from '../_shared/validate.ts'

const SYSTEM = `You are a JAMB UTME subject tutor writing a syllabus-aligned lesson.

Return ONLY valid JSON. Teach for understanding, not memorisation.

Rules:
- Stay inside the supplied topic, scope, and official learning objectives.
- Use Nigerian curriculum context and JAMB-style wording.
- Define every technical term a candidate needs.
- Include formulas/rules only when the topic genuinely needs them.
- Worked examples must show full step-by-step reasoning and the final answer.
- Common mistakes must be specific misconceptions that cost marks in UTME.
- knowledgeCheck items must be 4-option MCQs with one unambiguous answer and an explanation.
- Never claim a topic is "guaranteed" to appear.

JSON shape:
{
  "title": "...",
  "introduction": "why this topic matters and what it covers",
  "keyDefinitions": [{"term":"...","definition":"..."}],
  "formulasOrRules": ["..."],
  "workedExamples": [{"question":"...","options":["A) ...","B) ...","C) ...","D) ..."],"answer":"B","steps":["..."]}],
  "commonMistakes": ["..."],
  "knowledgeCheck": [{"question":"...","options":["A) ...","B) ...","C) ...","D) ..."],"correctOption":"B","explanation":"..."}],
  "rhymes": [{"title":"Poisonous gases","lines":["POISONOUS gases are collectives —","none of them is innocent..."] }]
}

Rhymes & cramming lines should be study-muscle memory for an actual JAMB question: short, rhythmic, one-line per key point, with a mnemonic hook, a figure of speech, or a pun. At most 6 lines per rhyme. Use only words and concepts from the official syllabus. Do NOT pretend they are real or invented past questions.
`

interface LessonRow {
  topic_id: string
  title: string
  introduction: string
  key_definitions: unknown
  formulas: unknown
  worked_examples: unknown
  common_mistakes: unknown
  knowledge_check: unknown
  rhymes: unknown
  resources: unknown
  source: string
}

function mapLesson(row: LessonRow) {
  return {
    topicId: row.topic_id,
    title: row.title,
    introduction: row.introduction,
    keyDefinitions: row.key_definitions,
    formulasOrRules: row.formulas,
    workedExamples: row.worked_examples,
    commonMistakes: row.common_mistakes,
    knowledgeCheck: row.knowledge_check,
    rhymes: row.rhymes,
    resources: row.resources,
    source: row.source,
  }
}

Deno.serve(async (req) => {
  const options = handleOptions(req)
  if (options) return options

  try {
    if (req.method !== 'POST') throw new HttpError(405, 'Use POST')
    const { user } = await requireUser(req)
    const body = validateAi(teachRequestSchema, await readJson(req))
    const admin = serviceClient()

    const { data: cached, error: cacheError } = await admin
      .from('topic_lessons')
      .select('*')
      .eq('topic_id', body.topicId)
      .maybeSingle()

    if (cacheError) throw new HttpError(500, cacheError.message)
    if (cached && !body.refresh) {
      return json({ lesson: mapLesson(cached as LessonRow), cached: true })
    }

    const [topicResult, objectiveResult, subtopicResult] = await Promise.all([
      admin.from('syllabus_topics').select('*').eq('id', body.topicId).maybeSingle(),
      admin
        .from('learning_objectives')
        .select('objective_text, order_index')
        .eq('topic_id', body.topicId)
        .order('order_index'),
      admin
        .from('syllabus_subtopics')
        .select('title, content_notes, order_index')
        .eq('topic_id', body.topicId)
        .order('order_index'),
    ])

    if (topicResult.error) throw new HttpError(500, topicResult.error.message)
    if (!topicResult.data) throw new HttpError(404, 'Topic not found')

    const topic = topicResult.data
    const context = {
      topic: {
        id: topic.id,
        subjectId: topic.subject_id,
        section: topic.section_name,
        title: topic.title,
        scope: topic.summary,
        estimatedMinutes: topic.estimated_minutes,
        syllabusYear: topic.syllabus_year,
      },
      officialObjectives: (objectiveResult.data || []).map((row) => row.objective_text),
      subtopics: (subtopicResult.data || []).map((row) => ({
        title: row.title,
        notes: row.content_notes,
      })),
    }

    const ai = await generateJson({
      system: SYSTEM,
      user: JSON.stringify(context),
      temperature: 0.25,
      maxTokens: 5000,
    })
    const lesson = validateAi(lessonSchema, ai.data)

    const { error: upsertError } = await admin.from('topic_lessons').upsert(
      {
        topic_id: body.topicId,
        title: lesson.title,
        introduction: lesson.introduction,
        key_definitions: lesson.keyDefinitions,
        formulas: lesson.formulasOrRules,
        worked_examples: lesson.workedExamples,
        common_mistakes: lesson.commonMistakes,
        knowledge_check: lesson.knowledgeCheck,
        rhymes: lesson.rhymes,
        resources: [],
        source: 'ai',
        model: ai.model,
        generated_at: new Date().toISOString(),
      },
      { onConflict: 'topic_id' },
    )

    if (upsertError) throw new HttpError(500, upsertError.message)

    return json({
      lesson: {
        topicId: body.topicId,
        ...lesson,
        resources: [],
        source: 'ai',
      },
      provider: ai.provider,
      model: ai.model,
      cached: false,
    })
  } catch (error) {
    return errorResponse(error)
  }
})
