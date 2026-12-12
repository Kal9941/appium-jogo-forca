// App lifecycle on the device: state isolation per scenario and launch (AGENTS.md `R-ISOLATE`).
// Strategy: the APK is installed once per run (`onPrepare`, tests/support/apk.js); before every scenario
// `mobile: clearApp` wipes the app's storage (guest session, cached profile) and `activateApp` opens it
// again — a fresh anonymous guest per scenario. Faster than reinstalling and just as hermetic, because the
// app's state lives in its storage (game state lives on the server, per guest user).
import { loadEnv } from './loadEnv.js'

const env = loadEnv()

const byTag = (tag) => `android=new UiSelector().resourceId("${tag}")`

export async function resetAppState(driver) {
  const appId = env.app.appPackage
  await driver.execute('mobile: terminateApp', { appId }).catch(() => {})
  await driver.execute('mobile: clearApp', { appId })
}

export async function launchApp(driver) {
  await driver.execute('mobile: activateApp', { appId: env.app.appPackage })
}

// Screens the app can settle on after a cold start (app `PROJECT_CONTEXT.md` §10): Home once the guest
// session and profile load, or Offline when there is no connection. No first-run dialogs exist yet; if
// the app adds one, dismiss it here (loop with priority over the target screen).
const START_SCREENS = ['home_text_title', 'offline_text_title']

export async function waitForStartScreen(driver, timeoutMs = 30000) {
  let settled = null
  await driver.waitUntil(async () => {
    for (const tag of START_SCREENS) {
      if ((await driver.$$(byTag(tag))).length > 0) { settled = tag; return true }
    }
    return false
  }, {
    timeout: timeoutMs,
    interval: 500,
    timeoutMsg: `timed out while waiting for the start screen (${START_SCREENS.join(' | ')}) after launch`,
  })
  return settled
}
