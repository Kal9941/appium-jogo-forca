// `npm run db:check`: is the Supabase `dev` database reachable with the suite's env.local.json?
// Prints only the outcome, never the URL key or any secret.
import { SupabaseService } from '../tests/services/SupabaseService.js'

try {
  await SupabaseService.ensureReachable()
  const rules = await SupabaseService.select('game_rules')
  console.log(`db reachable · anonymous sign-ins on · game_rules rows: ${rules.length}`)
} catch (error) {
  console.error(error.message)
  process.exit(1)
}
