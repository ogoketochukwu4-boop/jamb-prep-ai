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
- "knowledgeGapClusters" group related gaps (max 6). severity must be low, moderate, or critical.
- "prerequisiteBlockers" must reference prerequisite edges supplied in the input (max 8).
- "studyRecommendations" must be specific study actions, ordered urgent → high → normal, max 12.
- Keep every string tight: summary ≤ 5 sentences, each reason ≤ 2 sentences.
- Do not promise a score. Be concrete and honest about missing data.

JSON shape:
{
  "summary": "3-6 sentence diagnosis",
  "weakSubjects": [{"subjectId":"english","readiness":42,"reason":"..."}],
  "knowledgeGapClusters": [{"id":"cluster-1","name":"Algebra foundations","subjectId":"maths","severity":"critical","topicIds":["M1"],"advice":"..."}],
  "prerequisiteBlockers": [{"topicId":"M1","blockedTopicIds":["M5"],"reason":"..."}],
  "studyRecommendations": [{"topicId":"M1","priority":"urgent","action":"..."}]
}`

interface TopicLite {
  id: string
  subject_id: string
  title: string
  section_name: string | null
  estimated_minutes: number | null
}

interface AssessmentLite {
  topic_id: string
  status: string
}

interface PrerequisiteLite {
  topic_id: string
  prerequisite_topic_id: string
  importance?: string
}

/**
 * Deterministic diagnosis used if every AI model fails. It mirrors the app's
 * local readiness formula so the screen always returns a usable result.
 */
function deterministicAnalysis(
  topics: TopicLite[],
  assessments: AssessmentLite[],
  prerequisites: PrerequisiteLite[],
  activeSubjects: string[],
) {
  const statusByTopic = new Map(assessments.map((row) => [row.topic_id, row.status]))
  const statusOf = (topicId: string) => statusByTopic.get(topicId) || 'untriaged'

  const counts = new Map<
    string,
    { total: number; learnt: number; needsWork: number; yetToLearn: number }
  >()
  for (const subjectId of activeSubjects) {
    counts.set(subjectId, { total: 0, learnt: 0, needsWork: 0, yetToLearn: 0 })
  }

  for (const topic of topics) {
    const entry = counts.get(topic.subject_id)
    if (!entry) continue
    entry.total += 1
    const status = statusOf(topic.id)
    if (status === 'learnt') entry.learnt += 1
    else if (status === 'needs_work') entry.needsWork += 1
    else entry.yetToLearn += 1
  }

  const weakSubjects = [...counts.entries()]
    .map(([subjectId, entry]) => ({
      subjectId,
      readiness: Math.round(
        ((entry.learnt + entry.needsWork * 0.5) / Math.max(1, entry.total)) * 100,
      ),
      reason: `${entry.needsWork} shaky topic${entry.needsWork === 1 ? '' : 's'} and ${entry.yetToLearn} unlearnt topic${entry.yetToLearn === 1 ? '' : 's'}; ${entry.learnt} already learnt.`,
    }))
    .sort((a, b) => a.readiness - b.readiness)

  const gapTopics = topics.filter((topic) => statusOf(topic.id) !== 'learnt')
  const clusters = activeSubjects
    .map((subjectId) => {
      const subjectGaps = gapTopics.filter((topic) => topic.subject_id === subjectId)
      if (subjectGaps.length === 0) return null
      return {
        id: `cluster-${subjectId}`,
        name: `${subjectId} knowledge gaps`,
        subjectId,
        severity:
          subjectGaps.length >= 12
            ? ('critical' as const)
            : subjectGaps.length >= 5
              ? ('moderate' as const)
              : ('low' as const),
        topicIds: subjectGaps.slice(0, 30).map((topic) => topic.id),
        advice: `Close the ${subjectGaps.length} unmastered ${subjectId} topics in prerequisite order, then validate with timed questions.`,
      }
    })
    .filter(Boolean)
    .slice(0, 6)

  const topicIds = new Set(topics.map((topic) => topic.id))
  const blockerMap = new Map<string, Set<string>>()
  for (const edge of prerequisites) {
    if (!topicIds.has(edge.topic_id) || !topicIds.has(edge.prerequisite_topic_id)) continue
    if (statusOf(edge.prerequisite_topic_id) === 'learnt') continue
    if (statusOf(edge.topic_id) === 'learnt') continue
    const blocked = blockerMap.get(edge.prerequisite_topic_id) || new Set<string>()
    blocked.add(edge.topic_id)
    blockerMap.set(edge.prerequisite_topic_id, blocked)
  }

  const prerequisiteBlockers = [...blockerMap.entries()]
    .slice(0, 8)
    .map(([topicId, blocked]) => ({
      topicId,
      blockedTopicIds: [...blocked].slice(0, 20),
      reason: 'This prerequisite is not yet mastered, so dependent topics cannot be tackled reliably.',
    }))

  const recommendations = [
    ...prerequisiteBlockers.map((blocker) => ({
      topicId: blocker.topicId,
      priority: 'urgent' as const,
      action: 'Repair this prerequisite before moving to dependent topics.',
    })),
    ...gapTopics
      .filter((topic) => statusOf(topic.id) === 'needs_work')
      .slice(0, 6)
      .map((topic) => ({
        topicId: topic.id,
        priority: 'high' as const,
        action: `Revise ${topic.title} and solve 20 timed questions.`,
      })),
    ...gapTopics
      .filter((topic) => statusOf(topic.id) === 'yet_to_learn')
      .slice(0, 6)
      .map((topic) => ({
        topicId: topic.id,
        priority: 'normal' as const,
        action: `Study ${topic.title} from the syllabus lesson.`,
      })),
  ].slice(0, 12)

  const assessed = assessments.length
  return {
    summary: `You have assessed ${assessed} of ${topics.length} topics across ${activeSubjects.length} subjects. ${weakSubjects[0]?.reason || 'Start triaging to refine the diagnosis.'} Follow the ordered recommendations below, repairing prerequisites before new topics.`,
    weakSubjects,
    knowledgeGapClusters: clusters,
    prerequisiteBlockers,
    studyRecommendations: recommendations,
  }
}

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

    let analysis
    let provider = 'deterministic'
    let model = 'rule-based-fallback'
    let aiError: string | undefined
    try {
      const ai = await generateJson({
        system: SYSTEM,
        user: JSON.stringify(context),
        maxTokens: 2400,
        timeoutMs: 55000,
        model:
          Deno.env.get('AI_FAST_MODEL') || 'nvidia/nemotron-3.5-lightning:free',
      })
      analysis = validateAi(analysisSchema, ai.data)
      provider = ai.provider
      model = ai.model
    } catch (error) {
      console.error(
        'AI diagnosis failed; using deterministic diagnosis:',
        error instanceof Error ? error.message : error,
      )
      aiError = error instanceof Error ? error.message : String(error)
      analysis = deterministicAnalysis(
        topicResult.data as TopicLite[],
        assessments as AssessmentLite[],
        prerequisites as PrerequisiteLite[],
        activeSubjects,
      )
    }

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
      provider,
      model,
    })

    if (insertError) throw new HttpError(500, insertError.message)

    return json({
      analysis,
      provider,
      model,
      generatedAt: new Date().toISOString(),
      aiError,
    })
  } catch (error) {
    return errorResponse(error)
  }
})
