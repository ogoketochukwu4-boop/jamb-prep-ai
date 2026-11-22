import { z } from 'npm:zod@3.23.8'
import { HttpError } from './http.ts'

export function validateAi<T>(schema: z.ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data)
  if (!result.success) {
    const issues = result.error.issues
      .slice(0, 5)
      .map((issue) => `${issue.path.join('.') || 'root'}: ${issue.message}`)
      .join('; ')
    throw new HttpError(502, `AI returned JSON that failed validation: ${issues}`)
  }
  return result.data
}
