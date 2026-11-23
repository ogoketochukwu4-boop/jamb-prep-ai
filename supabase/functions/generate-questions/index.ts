import { generateJson } from '../_shared/ai.ts'
import { requireUser, serviceClient } from '../_shared/auth.ts'
import { errorResponse, handleOptions, HttpError, json, readJson } from '../_shared/http.ts'
import {
  questionsRequestSchema,
  questionsSchema,
  verificationSchema,
} from '../_shared/schemas.ts'
import { validateAi } from '../_shared/validate.ts'

/**
 * Hard UTME generator. The prompt encodes JAMB CBT conventions:
 * four options, one unambiguous answer, no trick wording, no "all/none of the above",
 * and difficulty calibrated to the top band of candidates rather than recall.
 */
const SYSTEM = `You are a senior JAMB UTME question setter and examiner for Nigeria's Unified Tertiary Matriculation Examination.

You write original CBT items that match the official JAMB syllabus and the way JAMB actually tests it: short stems, precise wording, four options, and distractors that diagnose real misconceptions.

## Non-negotiable JAMB conventions
- Exactly four options: A, B, C, D. Exactly one is correct.
- Never use "All of the above", "None of the above", "A and B", or any option that depends on another option.
- The stem must be self-contained. Never say "refer to the diagram" or "use the passage above" unless the passage is inside the stem.
- Use SI units, standard Nigerian notation (N for naira, °C, mol dm⁻³), and unambiguous symbols.
- Do not reproduce a real past question verbatim. You may test the same syllabus objective with fresh numbers and wording.
- No trivia that is not in the JAMB syllabus. No outdated facts, no disputed answers, no regional bias.
- Every distractor must be plausible and traceable to a specific student error (sign error, unit error, wrong formula, confusable term, off-by-one, misread tense, etc.).

## Difficulty calibration — HARD, top-band band
Write items that separate the top 10–20% of candidates. Hard must mean intellectually demanding, not unfair.
- An item must be worth ≥ 3 linked reasoning steps, or test a subtle distinction that weak candidates miss. Prefer application, analysis and multi-step calculation.
- NEVER write a single-substitution item ("state the formula", "what is the unit of X", one-step plug-in). Every numerical item must chain at least two operations, one of which is a unit conversion, a rearrangement, or a second concept.
- At least 80% of items must require applying principles, not reciting definitions. If a definition is being tested, wrap it in a scenario, not a bare "What is X?" stem.
- Combine two syllabus objectives in one item when it arises naturally (e.g. mole concept + limiting reactant, projectile motion + energy conservation, demand + elasticity, periodic table trends + electron configuration).
- Give only the necessary data. Use numbers that force careful manipulation (odd values, multi-step fractions, values requiring conversion). State required constants inside the stem (e.g. [g = 10 m/s²], [Na = 23, O = 16, H = 1], [π = 22/7]).
- Distractors must equal the results of likely WRONG methods: sign error, unit error, misread key term, off-by-one, swapped magnitude, wrong gas law constant, molecules/moles confusion. Each distractor should have a different, plausible error path.
- Spread the correctOption letters across A, B, C and D over the set — never cluster the key on one letter.

## JAMB item formats by subject
- English: use the real UTME formats — "choose the option nearest in meaning to the underlined word", "choose the option most opposite in meaning", sentence completion with four grammatically plausible options, interpretation of a short embedded passage, question tags, concord traps, idiom usage, and vowel/consonant or stress identification. Never definition-style recall.
- Mathematics: word problems with a Nigerian context (naira, market, transport, farm, school), "correct to 3 significant figures" or "leave your answer in surd form" where JAMB would, multi-step algebra/geometry/calculus, and data interpretation. Options must be numerically close enough that estimation alone fails.
- Physics/Chemistry/Biology: experiment or observation scenarios, tabulated data described in words, graph-reading stems ("the slope of the graph represents..."), and calculations that combine concepts. Biology favours application (inheritance crosses, ecological reasoning, physiology scenarios) over naming parts.
- Economics/Government/Computer: scenario and data stems (demand schedules, constitutional timelines, network diagrams described in words, truth tables) — analyse, don't define.
- For literature: test theme, character motivation, or device.
- Prose quality: write REAL JAMB-style items — full-sentence stems with a story arc or data story, varied sentence structure, varied verbs (not a pattern of "Find the value of X").
- Avoid mechanical output. Sometimes put the question stem first and the data second, sometimes embed data in a realistic scenario (experiment, map, table description).
- Do not make items hard by being vague or hiding information; hard is about depth, not opacity.

## Answer integrity
Before you emit JSON, silently solve every item yourself and confirm:
1. only one option satisfies the stem;
2. the stated correctOption is the one you computed;
3. the explanation's arithmetic and logic are correct;
4. no distractor is also defensible.
If an item fails any check, replace it.

## Output
Return ONLY valid JSON, no markdown, in exactly this shape:
{
  "questions": [
    {
      "question": "stem",
      "optionA": "...",
      "optionB": "...",
      "optionC": "...",
      "optionD": "...",
      "correctOption": "B",
      "explanation": "step-by-step reasoning that shows why B is right and the key distractors are wrong",
      "difficulty": "hard"
    }
  ]
}`

const MODERATOR = `You are the JAMB item-review moderator. Independently solve each submitted question and decide whether it may enter the bank.

For each question, work the problem from scratch. Then mark verdict:
- "pass": exactly one option is correct, the stated correctOption matches your solution, the item is unambiguous, syllabus-aligned, and has no second defensible answer.
- "fail": wrong key, two defensible answers, ambiguous wording, missing data, a distractor that is also correct, an invalid convention (e.g. "all of the above"), or a factual error.

Be strict. When in doubt, fail. If you solved it and the key is wrong, report the option you believe is correct in "correctOption".

Return ONLY valid JSON:
{
  "results": [
    { "index": 0, "verdict": "pass", "reason": "one short sentence", "correctOption": "B" }
  ]
}`

function optionList(question: {
  optionA: string
  optionB: string
  optionC: string
  optionD: string
}): string[] {
  return [question.optionA, question.optionB, question.optionC, question.optionD]
}

function hasDuplicateOptions(question: {
  optionA: string
  optionB: string
  optionC: string
  optionD: string
}): boolean {
  const normalised = optionList(question).map((option) =>
    option.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[.,;:!?]+$/, ''),
  )
  return new Set(normalised).size !== 4
}

Deno.serve(async (req) => {
  const options = handleOptions(req)
  if (options) return options

  try {
    if (req.method !== 'POST') throw new HttpError(405, 'Use POST')
    const { user } = await requireUser(req)
    const body = validateAi(questionsRequestSchema, await readJson(req))
    const admin = serviceClient()

    const [topicResult, objectiveResult] = await Promise.all([
      admin.from('syllabus_topics').select('*').eq('id', body.topicId).maybeSingle(),
      admin
        .from('learning_objectives')
        .select('objective_text, order_index')
        .eq('topic_id', body.topicId)
        .order('order_index'),
    ])

    if (topicResult.error) throw new HttpError(500, topicResult.error.message)
    if (!topicResult.data) throw new HttpError(404, 'Topic not found')

    const topic = topicResult.data
    const count = body.count ?? 6
    const difficulty = body.difficulty ?? 'hard'

    const context = {
      topic: {
        id: topic.id,
        subjectId: topic.subject_id,
        title: topic.title,
        scope: topic.summary,
        section: topic.section_name,
        syllabusYear: topic.syllabus_year,
      },
      officialObjectives: (objectiveResult.data || []).map((row) => row.objective_text),
      requestedCount: count,
      requestedDifficulty: difficulty,
      instructions:
        difficulty === 'hard'
          ? 'All items must be at the hard band described in the system prompt. Do not water them down. Variation: each question must read differently — vary sentence length, stem structure, the order of data introduction, and the scenarios used. No two items in the set may share a stem shape, and start stems with verbs, settings or data stories, not with question words like "What is".'
          : `Calibrate items to the ${difficulty} band, but keep JAMB conventions and answer integrity. Apply the same variation rule: variety across stems and scenarios.`,
    }

    const generation = await generateJson({
      system: SYSTEM,
      user: JSON.stringify(context),
      temperature: 0.45,
      // Six hard items with full worked explanations need ~5k output tokens.
      maxTokens: 6500,
    })
    const parsed = validateAi(questionsSchema, generation.data)
    let candidates = parsed.questions.slice(0, count)

    // Cheap structural gate before spending a moderation call.
    const duplicates = candidates.filter(hasDuplicateOptions)
    candidates = candidates.filter((question) => !hasDuplicateOptions(question))

    let moderationResults: Array<{
      index: number
      verdict: 'pass' | 'fail'
      reason: string
      correctOption?: 'A' | 'B' | 'C' | 'D'
    }> = []

    if (candidates.length > 0) {
      const moderation = await generateJson({
        system: MODERATOR,
        user: JSON.stringify({
          topic: {
            id: topic.id,
            subjectId: topic.subject_id,
            title: topic.title,
            objectives: (objectiveResult.data || []).map((row) => row.objective_text),
          },
          questions: candidates.map((question, index) => ({
            index,
            question: question.question,
            options: {
              A: question.optionA,
              B: question.optionB,
              C: question.optionC,
              D: question.optionD,
            },
            statedCorrectOption: question.correctOption,
            explanation: question.explanation,
          })),
        }),
        temperature: 0.1,
        maxTokens: 3000,
      })
      moderationResults = validateAi(verificationSchema, moderation.data).results
    }

    const verdictByIndex = new Map(moderationResults.map((result) => [result.index, result]))
    const accepted = candidates
      .map((question, index) => ({ question, index }))
      .filter(({ index }) => verdictByIndex.get(index)?.verdict === 'pass')
      .map(({ question, index }) => ({
        question,
        review: verdictByIndex.get(index)!,
      }))

    const rejected = candidates.length - accepted.length + duplicates.length
    if (accepted.length === 0) {
      throw new HttpError(
        502,
        'The AI question set failed moderation (wrong keys or ambiguity) and was not saved. Try again.',
      )
    }

    const { data: inserted, error: insertError } = await admin
      .from('question_bank')
      .insert(
        accepted.map(({ question }) => ({
          subject_id: topic.subject_id,
          topic_id: topic.id,
          question_text: question.question,
          option_a: question.optionA,
          option_b: question.optionB,
          option_c: question.optionC,
          option_d: question.optionD,
          correct_option: question.correctOption,
          explanation: question.explanation,
          difficulty: question.difficulty,
          source_type: 'ai_generated',
          verification_status: 'unverified',
        })),
      )
      .select(
        'id, question_text, option_a, option_b, option_c, option_d, explanation, difficulty',
      )

    if (insertError) throw new HttpError(500, insertError.message)

    // Answer keys stay in the response only because this endpoint is
    // authenticated and used for moderation; the practice/CBT RPCs never
    // expose correct_option to candidates.
    return json({
      topicId: topic.id,
      subjectId: topic.subject_id,
      verificationStatus: 'unverified',
      requested: count,
      generated: candidates.length,
      rejected,
      moderation: {
        passed: accepted.map(({ review }) => review),
        failed: moderationResults.filter((result) => result.verdict === 'fail'),
        duplicateOptions: duplicates.length,
      },
      questions: (inserted || []).map((row) => ({
        id: row.id,
        subjectId: topic.subject_id,
        topicId: topic.id,
        question: row.question_text,
        optionA: row.option_a,
        optionB: row.option_b,
        optionC: row.option_c,
        optionD: row.option_d,
        explanation: row.explanation,
        difficulty: row.difficulty,
        sourceType: 'ai_generated',
        verificationStatus: 'unverified',
      })),
      provider: generation.provider,
      model: generation.model,
    })
  } catch (error) {
    return errorResponse(error)
  }
})
