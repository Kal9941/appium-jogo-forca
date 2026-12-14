// Service Object for the `dev` QA account (S-001, db `PROJECT_CONTEXT.md` §8–§9): password sign-in and
// `qa_reset_player`, the only write this suite makes through HTTP — on its own allow-listed QA account,
// to arrange a known state (points, word list restarted). Never a mock (`[R-MOCK]`); credentials only
// in env.local.json (`qa.email`/`qa.password`), never logged.
import { loadEnv } from '../support/loadEnv.js'

const env = loadEnv()

export function qaCredentials() {
  const { email, password } = env.qa ?? {}
  if (!email || !password) {
    throw new Error('qa_credentials_missing: fill qa.email/qa.password in env.local.json (git-ignored)')
  }
  return { email, password }
}

async function call(route, { body, token }) {
  const url = env.supabase.url.replace(/\/+$/, '')
  const response = await fetch(`${url}${route}`, {
    method: 'POST',
    headers: {
      apikey: env.supabase.anonKey,
      authorization: `Bearer ${token ?? env.supabase.anonKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  })
  const text = await response.text()
  let json = null
  try { json = text ? JSON.parse(text) : null } catch { /* non-JSON body */ }
  return { status: response.status, body: json }
}

export const QaAccountService = {
  async signIn() {
    const result = await call('/auth/v1/token?grant_type=password', { body: qaCredentials() })
    if (result.status !== 200) throw new Error(`rpc_error: QA sign-in answered ${result.status} ${result.body?.error_code ?? ''}`)
    return result.body.access_token
  },

  // Sets the QA account's total points (level follows), words solved 0, deletes its games so the fixed
  // word list restarts at its first word → { totalPoints, level, wordsSolved }.
  async resetPlayer(totalPoints) {
    const token = await this.signIn()
    const result = await call('/rest/v1/rpc/qa_reset_player', { body: { p_total_points: totalPoints }, token })
    if (result.status !== 200) throw new Error(`rpc_error: qa_reset_player answered ${result.status} ${JSON.stringify(result.body)}`)
    return result.body
  },
}
