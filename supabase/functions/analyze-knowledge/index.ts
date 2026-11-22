import { generateJson } from '../_shared/ai.ts'
import { requireUser, serviceClient } from '../_shared/auth.ts'
import { errorResponse, handleOptions, HttpError, json } from '../_shared/http.ts'
import { analysisSchema } from '../_shared/schemas.ts'
import { validateAi } from '../_shared/validate.ts'

const SYSTEM = `You are an expert JAMB UTME academic diagnostician.

Analyse the candidate's topic assessment data and prerequisite graph. Diagnose structural knowledge gaps, not just surface statuses. A topic marked "learnt" that is a prerequisite for a "needs_work" topic is still a blocker if mastery is low.

Rules:
- Return ONLY valid JSON. No markdown, no commentary.
- Use only topic IDs and subject IDs supplied in the input. Never invent them.
- "weakSubjects" must include each subject that is not on track, ranked weakest first.
- "knowledgeGapClusters" group related gaps (max 12). severity must be low, moderate, or critical.
- "prerequisiteBlockers" must reference prerequisite edges supplied in the input.
- "studyRecommendations" must be specific study actions, ordered urgent → high → normal, max 40.
- Do not promise a score. Be concrete and honest about missing data.

JSON shape:
{
  "summary": "3-6 sentence diagnosis",
  "weakSubjects": [{"subjectId":"english","readiness":42,"reason":"..."}],
  "knowledgeGapClusters": [{"id":"cluster-1","name":"Algebra foundations","subjectId":"maths","severity":"critical","topicIds":["M1"],"advice":"..."}],
  "prerequisiteBlockers": [{"topicId":"M1","blockedTopicIds":["M5"],"reason":"..."}],
  "studyRecommendations": [{"topicId":"M1","priority":"urgent","action":"..."}]
}`

Deno.serve(async (req) => {
  const options = handleOptions(req)
  if (options) return options

  try {
    if (req.method !== 'POST') throw new HttpError(405, 'Use POST')
    const { user } = await requireUser(req)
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
      throw new HttpError(400, 'No syllabus topics found. Seed the syllabus before running analysis.')
    }

    const assessmentByTopic = new Map(assessments.map((row) => [row.topic_id, row]))
    const topicIds = new Set(topicResult.data.map((topic) => topic.id))
    const prerequisites = (prerequisiteResult.data || []).filter(
      (edge) => topicIds.has(edge.topic_id) && topicIds.has(edge.prerequisite_topic_id),
    )

    const context = {
      candidate: {
        targetScore: profile?.target_score ?? 300,
        targetCourse: profile?.target_course || 'Not provided',
        targetInstitution: profile?.target_institution || 'Not provided',
        dailyStudyHours: Number(profile?.daily_study_hours ?? 2.5),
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

    const ai = await generateJson({
      system: SYSTEM,
      user: JSON.stringify(context),
      maxTokens: 4000,
    })
    const analysis = validateAi(analysisSchema, ai.data)

    const countStatus = (status: string) =>
      assessments.filter((assessment) => assessment.status === status).length

    const { error: insertError } = await admin.from('ai_analyses').insert({
      user_id: user.id,
      total_topics_assessed: assessments.length,
      learnt_count: countStatus('learnt'),
      needs_work_count: countStatus('needs_work'),
      yet_to_learn_count: countStatus('yet_to_learn'),
      weak_subjects: analysis.weakSubjects,
      knowledge_gap_clusters: analysis.knowledgeGapClusters,
      prerequisite_blockers: analysis.prerequisiteBlockers,
      study_recommendations: analysis.studyRecommendations,
      provider: ai.provider,
      model: ai.model,
    })

    if (insertError) throw new HttpError(500, insertError.message)

    return json({
      analysis,
      provider: ai.provider,
      model: ai.model,
      generatedAt: new Date().toISOString(),
    })
  } catch (error) {
    return errorResponse(error)
  }
})
