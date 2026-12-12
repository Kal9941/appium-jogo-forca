import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const rootDir = path.join(__dirname, '..', '..')

function deepMerge(base, override) {
  for (const key of Object.keys(override)) {
    if (override[key] && typeof override[key] === 'object' && !Array.isArray(override[key])) {
      base[key] = deepMerge(base[key] || {}, override[key])
    } else {
      base[key] = override[key]
    }
  }
  return base
}

// `DEVICE_UDID` points a run at another device (e.g. a phone over adb wifi `<phone-ip>:5555`)
// without editing env.json or env.local.json; `DEVICE_NAME` only labels the report.
function applyEnvironmentVariables(env) {
  if (process.env.DEVICE_UDID) {
    env.device.udid = process.env.DEVICE_UDID
    env.device.name = process.env.DEVICE_NAME || process.env.DEVICE_UDID
  }
  return env
}

// env.json is versioned with placeholders and paths only; secrets (Supabase dev anon key, test
// account credentials) live in env.local.json (git-ignored), which overrides env.json when present.
// Relative paths (`app.apkDir`) are resolved against the repository root.
export function loadEnv() {
  let env = JSON.parse(readFileSync(path.join(rootDir, 'env.json'), 'utf-8'))
  const localPath = path.join(rootDir, 'env.local.json')
  if (existsSync(localPath)) env = deepMerge(env, JSON.parse(readFileSync(localPath, 'utf-8')))
  env.app.apkDir = path.resolve(rootDir, env.app.apkDir)
  return applyEnvironmentVariables(env)
}
