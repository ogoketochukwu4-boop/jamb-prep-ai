import { generateJson } from '../_shared/ai.ts'
import { requireUser, serviceClient } from '../_shared/auth.ts'
import { errorResponse, handleOptions, HttpError, json, readJson } from '../_shared/http.ts'
import { compactPlanSchema, planRequestSchema } from '../_shared/schemas.ts'
import { validateAi } from '../_shared/validate.ts'

const SYSTEM = `You are a JAMB UTME study planner.

Choose the weekly priorities for a 6-week programme from the candidate's assessment data and prerequisite graph. The server expands your brief into the full 42-day timetable, so you only return priorities.

Hard rules:
- Return ONLY valid JSON. No markdown.
- Exactly 6 weeks, weekNumber 1-6.
- For each week, "topicIds" lists 6-10 topic IDs in study order. Use only supplied topic IDs.
- "reviewTopicIds" lists 0-4 already-learnt topic IDs for short revision.
- Never repeat a topic ID in the same week. Avoid repeating across weeks unless it is a prerequisite that genuinely needs two passes.
- Prioritise prerequisite blockers first, then "needs_work", then "yet_to_learn". Balance the candidate's four subjects every week.
- "focus" is a short, concrete theme for the week (max 140 characters).
- "summary" is 2-3 sentences explaining the sequencing strategy.

JSON shape:
{
  "summary": "...",
  "weeks": [
    {"weekNumber":1,"focus":"Prerequisite repair: mole concept and algebra","topicIds":["M1","C2","C4","E1","P1"],"reviewTopicIds":["C1"]}
  ]
}`

function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

interface TopicLite {
  id: string
  subject_id: string
  title: string
}
interface AssessmentLite {
  topic_id: string
  status: string
}
interface PrerequisiteLite {
  topic_id: string
  prerequisite_topic_id: string
}

/**
 * Deterministic weekly brief used if every AI model fails. Prerequisite
 * blockers and shaky topics are scheduled first, then the rest of the
 * syllabus. The expansion below turns it into the same 42-day plan shape.
 */
function deterministicBrief(
  topics: TopicLite[],
  assessments: AssessmentLite[],
  prerequisites: PrerequisiteLite[],
) {
  const statusByTopic = new Map(assessments.map((row) => [row.topic_id, row.status]))
  const statusOf = (topicId: string) => statusByTopic.get(topicId) || 'untriaged'
  const blockers = new Set(
    prerequisites
      .filter(
        (edge) =>
          statusOf(edge.prerequisite_topic_id) !== 'learnt' &&
          statusOf(edge.topic_id) !== 'learnt',
      )
      .map((edge) => edge.prerequisite_topic_id),
  )

  const rank = (topic: TopicLite) => {
    if (blockers.has(topic.id)) return 0
    const status = statusOf(topic.id)
    if (status === 'needs_work') return 1
    if (status === 'learnt') return 3
    return 2
  }

  const ordered = [...topics].sort((a, b) => rank(a) - rank(b))
  const pool = ordered.length ? ordered : topics
  const focuses = [
    'Prerequisite repair and foundational gaps',
    'Core syllabus coverage across all four subjects',
    'Calculation-heavy topics and applied practice',
    'High-yield revision and past-question drills',
    'Mock examinations and weak-area repair',
    'Final sprint: timing, accuracy and confidence',
  ]

  const weeks = Array.from({ length: 6 }, (_, weekIndex) => {
    const topicIds: string[] = []
    for (let slot = 0; slot < 8; slot += 1) {
      const topic = pool[(weekIndex * 8 + slot) % pool.length]
      if (topic && !topicIds.includes(topic.id)) topicIds.push(topic.id)
    }
    return {
      weekNumber: weekIndex + 1,
      focus: focuses[weekIndex],
      topicIds,
      reviewTopicIds: [],
    }
  })

  return {
    summary:
      'A prerequisite-first six-week sequence built from your assessment data. Repair blockers first, then cover the remaining syllabus and finish with timed mocks.',
    weeks,
  }
}

Deno.serve(async (req) => {
  const options = handleOptions(req)
  if (options) return options

  try {
    if (req.method !== 'POST') throw new HttpError(405, 'Use POST')
    const { user } = await requireUser(req)
    const body = validateAi(planRequestSchema, await readJson(req))
    const admin = serviceClient()

    const [profileResult, subjectResult, assessmentResult] = await Promise.all([
      admin.from('profiles').select('*').eq('id', user.id).maybeSingle(),
      admin.from('student_subjects').select('subject_id').eq('user_id', user.id),
      admin.from('student_assessments').select('*').eq('user_id', user.id),
    ])

    if (subjectResult.error) throw new HttpError(500, subjectResult.error.message)
    if (assessmentResult.error) throw new HttpError(500, assessmentResult.error.message)

    const profile = profileResult.data
    const assessments = assessmentResult.data || []
    const subjectIds = (subjectResult.data || []).map((row) => row.subject_id)
    const activeSubjects = subjectIds.length
      ? subjectIds
      : ['english', 'maths', 'physics', 'chemistry']

    const [topicResult, prerequisiteResult] = await Promise.all([
      admin
        .from('syllabus_topics')
        .select('id, subject_id, title, section_name, estimated_minutes')
        .in('subject_id', activeSubjects)
        .order('subject_id')
        .order('order_index'),
      admin
        .from('topic_prerequisites')
        .select('topic_id, prerequisite_topic_id, importance'),
    ])

    if (topicResult.error) throw new HttpError(500, topicResult.error.message)
    if (!topicResult.data?.length) {
      throw new HttpError(400, 'No syllabus topics found. Seed the syllabus first.')
    }

    const assessmentByTopic = new Map(assessments.map((row) => [row.topic_id, row]))
    const topicIds = new Set(topicResult.data.map((topic) => topic.id))
    const prerequisites = (prerequisiteResult.data || []).filter(
      (edge) => topicIds.has(edge.topic_id) && topicIds.has(edge.prerequisite_topic_id),
    )

    const dailyMinutes =
      body.dailyMinutes ?? Math.round(Number(profile?.daily_study_hours ?? 2.5) * 60)
    const startDate = body.startDate || new Date().toISOString().slice(0, 10)

    const context = {
      candidate: {
        dailyMinutes,
        targetScore: profile?.target_score ?? 300,
        targetCourse: profile?.target_course || 'Not provided',
        startDate,
      },
      subjects: activeSubjects,
      topics: topicResult.data.map((topic) => {
        const assessment = assessmentByTopic.get(topic.id)
        return {
          id: topic.id,
          subjectId: topic.subject_id,
          title: topic.title,
          section: topic.section_name,
          estimatedMinutes: topic.estimated_minutes,
          status: assessment?.status ?? 'untriaged',
          mastery: assessment?.mastery_score ?? 0,
        }
      }),
      prerequisites,
    }

    let brief
    let provider = 'deterministic'
    let model = 'rule-based-fallback'
    try {
      const ai = await generateJson({
        system: SYSTEM,
        user: JSON.stringify(context),
        temperature: 0.25,
        maxTokens: 2200,
        timeoutMs: 55000,
        model:
          Deno.env.get('AI_FAST_MODEL') || 'nvidia/nemotron-3.5-lightning:free',
      })
      brief = validateAi(compactPlanSchema, ai.data)
      provider = ai.provider
      model = ai.model
    } catch (error) {
      console.error(
        'AI planner failed; using deterministic brief:',
        error instanceof Error ? error.message : error,
      )
      brief = deterministicBrief(
        topicResult.data as TopicLite[],
        assessments as AssessmentLite[],
        prerequisites as PrerequisiteLite[],
      )
    }

    // Expand the model's priority brief into a full, deterministic timetable.
    // The AI decides what to study and in what order; the server owns the
    // 42-day structure so the result is always complete and consistent.
    const topicById = new Map(topicResult.data.map((topic) => [topic.id, topic]))
    const statusByTopic = new Map(assessments.map((row) => [row.topic_id, row.status]))
    const fallbackTopics = topicResult.data.slice(0, 12)

    const sessionMinutes = Math.max(15, Math.min(120, Math.round(dailyMinutes / 2)))
    const mockMinutes = Math.min(240, Math.max(60, dailyMinutes))

    const plan = {
      weeks: brief.weeks.map((week) => {
        const picked: Array<{ topicId: string; sessionType: string }> = []
        for (const id of [...week.topicIds, ...(week.reviewTopicIds || [])]) {
          const topic = topicById.get(id)
          if (!topic || picked.some((entry) => entry.topicId === id)) continue
          const status = statusByTopic.get(id) || 'untriaged'
          picked.push({
            topicId: id,
            sessionType:
              status === 'needs_work'
                ? 'practice_drill'
                : status === 'learnt'
                  ? 'revision'
                  : 'new_topic',
          })
        }

        const pool = picked.length
          ? picked
          : fallbackTopics.map((topic) => ({
              topicId: topic.id,
              sessionType: 'new_topic',
            }))
        const ordered = Array.from({ length: 12 }, (_, index) =>
          pool[index % pool.length],
        )

        const days = Array.from({ length: 7 }, (_, dayIndex) => {
          const dayNumber = dayIndex + 1
          if (dayNumber === 7) {
            return {
              dayNumber,
              sessions: [
                {
                  clientKey: `w${week.weekNumber}-d${dayNumber}-s1`,
                  subjectId: activeSubjects[0],
                  topicId: null,
                  durationMinutes: mockMinutes,
                  sessionType: 'mock_exam',
                  objectives: [
                    'Sit a timed full UTME CBT mock under exam conditions',
                    'Review every wrong answer before the next week',
                  ],
                },
              ],
            }
          }

          return {
            dayNumber,
            sessions: [0, 1].map((slot) => {
              const entry = ordered[(dayNumber - 1) * 2 + slot]
              const topic = topicById.get(entry.topicId) || fallbackTopics[0]
              return {
                clientKey: `w${week.weekNumber}-d${dayNumber}-s${slot + 1}`,
                subjectId: topic.subject_id,
                topicId: topic.id,
                durationMinutes: sessionMinutes,
                sessionType: entry.sessionType,
                objectives: [
                  `Study: ${topic.title}`,
                  `Solve 20 UTME questions on ${topic.title}`,
                ],
              }
            }),
          }
        })

        return {
          weekNumber: week.weekNumber,
          focus: week.focus,
          days,
        }
      }),
    }

    await admin
      .from('study_plans')
      .update({ is_active: false })
      .eq('user_id', user.id)
      .eq('is_active', true)

    const { data: planRow, error: planError } = await admin
      .from('study_plans')
      .insert({
        user_id: user.id,
        start_date: startDate,
        end_date: addDays(startDate, 41),
        daily_allocated_minutes: dailyMinutes,
        is_active: true,
      })
      .select('id')
      .single()

    if (planError || !planRow) {
      throw new HttpError(500, planError?.message || 'Could not create study plan')
    }

    const rows = []
    for (const week of plan.weeks) {
      for (const day of week.days) {
        const scheduledDate = addDays(startDate, day.dayNumber - 1)
        day.sessions.forEach((session, index) => {
          const subjectId = activeSubjects.includes(session.subjectId)
            ? session.subjectId
            : activeSubjects[0]
          const topicId = session.topicId && topicIds.has(session.topicId) ? session.topicId : null

          rows.push({
            plan_id: planRow.id,
            user_id: user.id,
            client_key: session.clientKey || `w${week.weekNumber}-d${day.dayNumber}-s${index + 1}`,
            week_number: week.weekNumber,
            day_number: day.dayNumber,
            scheduled_date: scheduledDate,
            subject_id: subjectId,
            topic_id: topicId,
            duration_minutes: session.durationMinutes,
            session_type: session.sessionType,
            status: 'pending',
            target_questions: session.sessionType === 'mock_exam' ? 60 : 25,
            learning_objectives: session.objectives,
          })
        })
      }
    }

    const { error: sessionError } = await admin
      .from('study_sessions')
      .upsert(rows, { onConflict: 'user_id,client_key' })

    if (sessionError) throw new HttpError(500, sessionError.message)

    return json({
      plan: {
        id: planRow.id,
        startDate,
        endDate: addDays(startDate, 41),
        dailyMinutes,
        summary: brief.summary,
        weeks: plan.weeks,
      },
      provider,
      model,
    })
  } catch (error) {
    return errorResponse(error)
  }
})
