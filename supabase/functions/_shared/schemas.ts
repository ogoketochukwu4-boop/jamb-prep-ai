import { z } from 'npm:zod@3.23.8'

export const analysisSchema = z.object({
  summary: z.string().min(20).max(4000),
  weakSubjects: z
    .array(
      z.object({
        subjectId: z.string(),
        readiness: z.number().min(0).max(100),
        reason: z.string().max(1200),
      }),
    )
    .max(10),
  knowledgeGapClusters: z
    .array(
      z.object({
        id: z.string().max(80),
        name: z.string().max(400),
        subjectId: z.string(),
        severity: z.enum(['low', 'moderate', 'critical']),
        topicIds: z.array(z.string()).max(60),
        advice: z.string().max(2500),
      }),
    )
    .max(12),
  prerequisiteBlockers: z
    .array(
      z.object({
        topicId: z.string(),
        blockedTopicIds: z.array(z.string()).max(40),
        reason: z.string().max(1200),
      }),
    )
    .max(40),
  studyRecommendations: z
    .array(
      z.object({
        topicId: z.string(),
        priority: z.enum(['urgent', 'high', 'normal']),
        action: z.string().max(1500),
      }),
    )
    .max(40),
})

/**
 * Compact AI plan brief. Asking a model for 84 fully written sessions is slow
 * and unreliable on free tiers, so the model only chooses weekly priorities;
 * the server expands them into the full 42-day schedule.
 */
export const compactPlanSchema = z.object({
  summary: z.string().max(1500).optional().default(''),
  weeks: z
    .array(
      z.object({
        weekNumber: z.number().int().min(1).max(6),
        focus: z.string().min(3).max(300),
        topicIds: z.array(z.string()).min(1).max(10),
        reviewTopicIds: z.array(z.string()).max(6).default([]),
      }),
    )
    .length(6),
})

export const planSchema = z.object({
  weeks: z
    .array(
      z.object({
        weekNumber: z.number().int().min(1).max(6),
        focus: z.string().max(300),
        days: z
          .array(
            z.object({
              dayNumber: z.number().int().min(1).max(42),
              sessions: z
                .array(
                  z.object({
                    clientKey: z.string().min(1).max(64),
                    subjectId: z.string(),
                    topicId: z.string().nullable(),
                    durationMinutes: z.number().int().min(10).max(240),
                    sessionType: z.enum(['new_topic', 'revision', 'practice_drill', 'mock_exam']),
                    objectives: z.array(z.string()).max(6).default([]),
                  }),
                )
                .min(1)
                .max(4),
            }),
          )
          .length(7),
      }),
    )
    .length(6),
})

export const lessonSchema = z.object({
  title: z.string().max(200),
  introduction: z.string().min(40).max(5000),
  keyDefinitions: z
    .array(z.object({ term: z.string().max(120), definition: z.string().max(1200) }))
    .max(15)
    .default([]),
  formulasOrRules: z.array(z.string().max(800)).max(15).default([]),
  workedExamples: z
    .array(
      z.object({
        question: z.string().max(1500),
        options: z.array(z.string().max(400)).length(4).optional(),
        answer: z.string().max(800),
        steps: z.array(z.string().max(1000)).min(1).max(12),
      }),
    )
    .max(8)
    .default([]),
  commonMistakes: z.array(z.string().max(800)).max(12).default([]),
  knowledgeCheck: z
    .array(
      z.object({
        question: z.string().max(1500),
        options: z.array(z.string().max(400)).length(4),
        correctOption: z.enum(['A', 'B', 'C', 'D']),
        explanation: z.string().max(1200),
      }),
    )
    .max(8)
    .default([]),
  rhymes: z
    .array(
      z.object({
        title: z.string().max(200),
        lines: z.array(z.string().max(900)).min(2).max(6),
      }),
    )
    .max(10)
    .default([]),
})

export const questionsSchema = z.object({
  questions: z
    .array(
      z.object({
        question: z.string().min(10).max(2000),
        optionA: z.string().min(1).max(500),
        optionB: z.string().min(1).max(500),
        optionC: z.string().min(1).max(500),
        optionD: z.string().min(1).max(500),
        correctOption: z.enum(['A', 'B', 'C', 'D']),
        explanation: z.string().min(10).max(3000),
        difficulty: z.enum(['easy', 'medium', 'hard']),
      }),
    )
    .min(1)
    .max(20),
})

export const verificationSchema = z.object({
  results: z
    .array(
      z.object({
        index: z.number().int().min(0).max(19),
        verdict: z.enum(['pass', 'fail']),
        reason: z.string().min(3).max(600),
        correctOption: z.enum(['A', 'B', 'C', 'D']).optional(),
      }),
    )
    .min(1)
    .max(20),
})

export const planRequestSchema = z.object({
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  dailyMinutes: z.number().int().min(30).max(720).optional(),
})

export const teachRequestSchema = z.object({
  topicId: z.string().min(1),
  /** Bypass the cached lesson and regenerate rhymes too. */
  refresh: z.boolean().optional(),
})

export const questionsRequestSchema = z.object({
  topicId: z.string().min(1),
  count: z.number().int().min(1).max(20).optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
})
