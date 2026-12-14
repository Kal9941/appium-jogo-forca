// Error classifier: every failure gets a known category so the report cites it, never
// "the selector seems wrong" (AGENTS.md `[R-REPORT]`). Categories and their first step:
// .agents/PROJECT_CONTEXT.md §7. Ported from appium-prime-visita-3/tests/support/errorHandler.js.
import {
  existsSync, readFileSync, writeFileSync, mkdirSync,
} from 'node:fs'
import path from 'node:path'

export const ErrorCategory = {
  DB_UNAVAILABLE: 'db_unavailable',
  APK_MISSING: 'apk_missing',
  QA_CREDENTIALS_MISSING: 'qa_credentials_missing',
  APP_INSTALL_OR_LAUNCH_FAILURE: 'app_install_or_launch_failure',
  APP_NOT_RESPONDING: 'app_not_responding',
  ELEMENT_NOT_INTERACTABLE: 'element_not_interactable',
  SELECTOR_MISSING: 'selector_missing',
  WAIT_TIMEOUT: 'wait_timeout',
  RPC_ERROR: 'rpc_error',
  UNKNOWN: 'unclassified',
}

// Order matters: the first rule that matches wins.
const RULES = [
  { category: ErrorCategory.DB_UNAVAILABLE, match: /db_unavailable/i },
  { category: ErrorCategory.APK_MISSING, match: /apk_missing/i },
  { category: ErrorCategory.QA_CREDENTIALS_MISSING, match: /qa_credentials_missing/i },
  { category: ErrorCategory.APP_INSTALL_OR_LAUNCH_FAILURE, match: /session not created|SessionNotCreated|InstallError|INSTALL_FAILED|unable to launch|failed to start|activity.*(not found|does not exist)/i },
  { category: ErrorCategory.APP_NOT_RESPONDING, match: /not responding|\bANR\b|ECONNREFUSED|instrumentation process (is )?not running|has crashed|crashed|proxy.*(died|closed)/i },
  { category: ErrorCategory.ELEMENT_NOT_INTERACTABLE, match: /not interactable|element not visible|is not clickable|obscured|stale element/i },
  { category: ErrorCategory.SELECTOR_MISSING, match: /no such element|could not locate|NoSuchElement/i },
  { category: ErrorCategory.WAIT_TIMEOUT, match: /wait for.*(to be|to exist)|timed out while waiting|still not (displayed|existing)/i },
  { category: ErrorCategory.RPC_ERROR, match: /\bJF0\d\d\b|PGRST\d+|rpc .* failed/i },
]

// Registry of auto-discovered categories, shared across runs (append-only, AGENTS.md §5): the same
// normalized shape of an unknown error always gets the same new category; a category that repeats is
// promoted to RULES above.
const REGISTRY_PATH = path.join('tests', 'reports', 'error-categories.json')

let registryCache = null

function loadRegistry() {
  if (registryCache) return registryCache
  try {
    registryCache = existsSync(REGISTRY_PATH) ? JSON.parse(readFileSync(REGISTRY_PATH, 'utf-8')) : {}
  } catch {
    registryCache = {}
  }
  return registryCache
}

function saveRegistry(registry) {
  mkdirSync(path.dirname(REGISTRY_PATH), { recursive: true })
  writeFileSync(REGISTRY_PATH, JSON.stringify(registry, null, 2), 'utf-8')
}

// Strips variable parts (UUID, numbers, quoted text) so the same failure with another value
// falls into the same category.
function normalizeSignature(message) {
  return message
    .toLowerCase()
    .replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, '<uuid>')
    .replace(/"[^"]*"|'[^']*'/g, '<value>')
    .replace(/\d+/g, '<n>')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 200)
}

function slugifyForCategory(message) {
  const words = message
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 6)
  return `discovered_${words.join('_') || 'no_description'}`.slice(0, 80)
}

function classifyUnknown(message) {
  if (!message) return { category: ErrorCategory.UNKNOWN, discovered: false }
  const signature = normalizeSignature(message)
  const registry = loadRegistry()
  if (registry[signature]) return { category: registry[signature], discovered: true }
  const category = slugifyForCategory(message)
  registry[signature] = category
  saveRegistry(registry)
  return { category, discovered: true }
}

export function classifyError(error) {
  const message = error?.message ?? String(error)
  const rule = RULES.find((r) => r.match.test(message))
  if (rule) return { category: rule.category, message, stack: error?.stack, discovered: false }
  const { category, discovered } = classifyUnknown(message)
  return { category, message, stack: error?.stack, discovered }
}
