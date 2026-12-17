import { mkdirSync, writeFileSync, appendFileSync } from 'node:fs'
import path from 'node:path'
import { classifyError } from './errorHandler.js'

// A `getPageSource()` dump below this size probably came from a wrong/empty screen (crash, another
// app on top, lock screen) — AGENTS.md `[R-EVID]`. Initial value; calibrate with real dumps of the app.
const SUSPICIOUSLY_SMALL_PAGE_SOURCE_BYTES = 1500

function formatLogLine(record) {
  const suspectNote = record.pageSourceSuspect ? ' ⚠ suspicious — smaller than expected, may be a wrong/empty screen' : ''
  const discoveredNote = record.discovered ? ' (new auto-discovered category — see tests/reports/error-categories.json)' : ''
  return [
    `[${record.timestamp}] ${record.testTitle}`,
    `  category: ${record.category ?? 'unclassified'}${discoveredNote}`,
    `  message: ${record.message ?? '(no message)'}`,
    `  screenshot: ${record.screenshotPath ?? '(capture failed)'}`,
    `  page-source: ${record.pageSourcePath ?? '(capture failed)'} (${record.pageSourceBytes} bytes)${suspectNote}`,
    `  logcat: ${record.logcatPath ?? '(not captured)'}`,
    `  video: ${record.videoPath ?? '(not captured)'}`,
    '',
  ].join('\n')
}

// Path prefix of every artifact of one failed scenario (screenshot, page-source, video, logcat).
export function artifactBase(sessionLabel, testTitle) {
  const dir = path.join('tests', 'reports', sessionLabel)
  mkdirSync(dir, { recursive: true })
  return path.join(dir, testTitle.replace(/[^a-z0-9-_]+/gi, '_'))
}

// Screenshot + UI tree dump at the moment of failure, namespaced per session, plus the consolidated log
// and a pointer to the last failure. `evidence` = paths saved by evidence.js (video, logcat). Diagnosis
// order (`[R-EVID]`): failures.jsonl → classified record → logcat → page-source → screenshot → video.
export async function captureFailureArtifacts({
  driver, sessionLabel, testTitle, error, evidence = {},
}) {
  const dir = path.join('tests', 'reports', sessionLabel)
  const base = artifactBase(sessionLabel, testTitle)
  const classified = error ? classifyError(error) : null

  let screenshotPath = null
  try {
    writeFileSync(`${base}.png`, await driver.takeScreenshot(), 'base64')
    screenshotPath = `${base}.png`
  } catch (err) {
    writeFileSync(`${base}.screenshot-error.txt`, String(err))
  }

  let pageSourcePath = null
  let pageSourceBytes = 0
  try {
    const pageSource = await driver.getPageSource()
    pageSourceBytes = Buffer.byteLength(pageSource, 'utf-8')
    pageSourcePath = `${base}.page-source.xml`
    writeFileSync(pageSourcePath, pageSource)
  } catch (err) {
    writeFileSync(`${base}.page-source-error.txt`, String(err))
  }

  const record = {
    timestamp: new Date().toISOString(),
    testTitle,
    category: classified?.category ?? null,
    discovered: classified?.discovered ?? false,
    message: classified?.message ?? null,
    screenshotPath,
    pageSourcePath,
    pageSourceBytes,
    pageSourceSuspect: pageSourceBytes > 0 && pageSourceBytes < SUSPICIOUSLY_SMALL_PAGE_SOURCE_BYTES,
    logcatPath: evidence.logcatPath ?? null,
    videoPath: evidence.videoPath ?? null,
  }
  const logLine = formatLogLine(record)
  appendFileSync(path.join(dir, 'failures.jsonl'), `${JSON.stringify(record)}\n`, 'utf-8')
  appendFileSync(path.join(dir, 'failures.log'), logLine, 'utf-8')
  writeFileSync(path.join(dir, 'last-failure.json'), JSON.stringify(record, null, 2), 'utf-8')
  writeFileSync(path.join(dir, 'last-failure.log'), logLine, 'utf-8')
  return dir
}

export function logClassifiedFailure(error) {
  const classified = classifyError(error)
  const discoveredNote = classified.discovered ? ' (new auto-discovered category)' : ''
  console.error(`[${classified.category}]${discoveredNote} ${classified.message}`)
  return classified
}
