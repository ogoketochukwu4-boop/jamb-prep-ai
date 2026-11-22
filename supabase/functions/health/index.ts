import { aiStatus } from '../_shared/ai.ts'
import { errorResponse, handleOptions, json } from '../_shared/http.ts'

Deno.serve(async (req) => {
  const options = handleOptions(req)
  if (options) return options

  try {
    return json({
      ok: true,
      service: 'jamb-prep-ai',
      ai: await aiStatus(),
      time: new Date().toISOString(),
    })
  } catch (error) {
    return errorResponse(error)
  }
})
