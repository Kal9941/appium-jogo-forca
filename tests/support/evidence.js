// Per-scenario failure evidence (ROADMAP P2-02 item 4): a screen recording and the app's own log
// (`logcat -s Forca`, one line per Supabase call) from the start of the scenario. Both are started in
// `beforeScenario`; on a failure they are saved next to the screenshot/page-source and attached to the
// Allure report; on a pass the recording is discarded. Evidence never fails a scenario: any error here is
// logged and the run goes on.
import { writeFileSync } from 'node:fs'
import { addAttachment } from '@wdio/allure-reporter'
import { shell } from './device.js'

// Android `screenrecord` stops itself at 180 s; the cucumber step timeout is 90 s, so one scenario fits.
const RECORDING_TIME_LIMIT_S = 180
// Fallback when the scenario-start filter returns nothing (an `@clock` scenario moved the clock back).
const LOGCAT_FALLBACK_LINES = 300
const APP_LOG_TAG = 'Forca'

let scenarioStartEpoch = null
let recording = false

// Called first in `beforeScenario`, before the app reset, so the video shows the whole scenario.
export async function startScenarioEvidence(driver) {
  scenarioStartEpoch = null
  recording = false
  try {
    scenarioStartEpoch = String(await shell(driver, 'date', ['+%s'])).trim()
  } catch (err) {
    console.warn(`evidence: device time unavailable, logcat falls back to the last ${LOGCAT_FALLBACK_LINES} lines: ${err.message}`)
  }
  try {
    await driver.startRecordingScreen({ timeLimit: String(RECORDING_TIME_LIMIT_S), forceRestart: true })
    recording = true
  } catch (err) {
    console.warn(`evidence: screen recording not started: ${err.message}`)
  }
}

async function readAppLog(driver) {
  // Epoch format `sssss.mmm` has no spaces: safe through `adb shell` argument joining.
  if (scenarioStartEpoch) {
    const out = String(await shell(driver, 'logcat', ['-d', '-v', 'time', '-s', APP_LOG_TAG, '-T', `${scenarioStartEpoch}.000`]))
    // Only "--------- beginning of main" banners = nothing logged since the start time.
    if (out.split('\n').some((l) => l.trim() && !l.startsWith('-'))) return out
  }
  return String(await shell(driver, 'logcat', ['-d', '-v', 'time', '-s', APP_LOG_TAG, '-t', String(LOGCAT_FALLBACK_LINES)]))
}

// Called in `afterScenario`. `base` = the failure artifacts' path prefix (null on a pass). Returns the
// saved paths so the failure record can point to them.
export async function finishScenarioEvidence(driver, { failed, base }) {
  const saved = { videoPath: null, logcatPath: null }

  if (recording) {
    try {
      const video = await driver.stopRecordingScreen()
      if (failed && video) {
        const buffer = Buffer.from(video, 'base64')
        saved.videoPath = `${base}.mp4`
        writeFileSync(saved.videoPath, buffer)
        await addAttachment('Screen recording', buffer, 'video/mp4')
      }
    } catch (err) {
      console.warn(`evidence: screen recording not saved: ${err.message}`)
    }
    recording = false
  }

  if (failed) {
    try {
      const log = await readAppLog(driver)
      saved.logcatPath = `${base}.logcat.txt`
      writeFileSync(saved.logcatPath, log, 'utf-8')
      await addAttachment(`logcat -s ${APP_LOG_TAG}`, log, 'text/plain')
    } catch (err) {
      console.warn(`evidence: app log not saved: ${err.message}`)
    }
  }
  return saved
}
