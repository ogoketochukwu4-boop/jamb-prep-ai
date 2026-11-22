import { createClient, type SupabaseClient, type User } from 'npm:@supabase/supabase-js@2'
import { HttpError } from './http.ts'

function env(name: string): string {
  const value = Deno.env.get(name)
  if (!value) throw new HttpError(500, `Server is missing required secret: ${name}`)
  return value
}

/** Client scoped to the caller's JWT (RLS applies). */
export function userClient(req: Request): SupabaseClient {
  const authorization = req.headers.get('Authorization')
  if (!authorization?.startsWith('Bearer ')) {
    throw new HttpError(401, 'Missing bearer token')
  }

  return createClient(env('SUPABASE_URL'), env('SUPABASE_ANON_KEY'), {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

/** Service-role client. Server-side only; bypasses RLS. */
export function serviceClient(): SupabaseClient {
  return createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

export async function requireUser(req: Request): Promise<{
  user: User
  client: SupabaseClient
}> {
  const client = userClient(req)
  const { data, error } = await client.auth.getUser()
  if (error || !data.user) {
    throw new HttpError(401, 'Invalid or expired session')
  }
  return { user: data.user, client }
}
