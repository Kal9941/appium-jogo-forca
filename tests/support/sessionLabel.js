import { loadEnv } from './loadEnv.js'

const env = loadEnv()

// DD-MM-YYYY_HH-mm-ss-SSS, used to name report folders. Milliseconds avoid collisions between
// processes started in the same second (the wdio worker re-runs the config from scratch).
export function formatTimestamp(date = new Date()) {
  const pad = (n, len = 2) => String(n).padStart(len, '0')
  return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()}_`
    + `${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}-${pad(date.getMilliseconds(), 3)}`
}

// Artifacts are namespaced per run so concurrent runs never overwrite each other's evidence
// (AGENTS.md `[R-MULTI]`).
export function getSessionLabel() {
  return process.env.SESSION_LABEL || `${env.session.defaultLabel}-${formatTimestamp()}`
}
