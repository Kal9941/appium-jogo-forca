import { When, Then } from '@wdio/cucumber-framework'
import { expect, driver } from '@wdio/globals'
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { HomePage } from '../pages/HomePage.js'
import { SettingsPage, SETTINGS } from '../pages/SettingsPage.js'
import { launchApp, waitForStartScreen } from '../support/appLifecycle.js'
import { loadEnv } from '../support/loadEnv.js'
import { getSessionLabel } from '../support/sessionLabel.js'
import { installedVersionName } from '../support/apk.js'
import { openAndDismissGoogleSheet, expectNoNoticeFor } from './4.account.steps.js'

const env = loadEnv()
const sessionLabel = getSessionLabel()
const settings = () => new SettingsPage(driver)

// The dark theme itself is visual: the switch state is the assertion (`[R-ID]`); a screenshot is saved as
// evidence the session reads, never asserted.
async function evidence(name) {
  const dir = path.join('tests', 'reports', sessionLabel, 'evidence')
  mkdirSync(dir, { recursive: true })
  writeFileSync(path.join(dir, `${name}.png`), await driver.takeScreenshot(), 'base64')
}

// ---- shared

When('the player opens the settings screen', async () => {
  const home = new HomePage(driver)
  await home.waitUntilLoaded()
  await home.tap(SETTINGS.open)
  await settings().waitUntilLoaded()
})

// ---- 8.1 A guest sees the settings screen with dark mode off and the Google sign-in

Then('the settings screen shows dark mode off and the guest account section', async () => {
  expect(await settings().textOf(SETTINGS.title)).toBe('Configurações')
  expect(await settings().textOf(SETTINGS.sectionLook)).toBe('APARÊNCIA')
  // The row carries the toggle state (`A-002`): prove it is a real toggle before reading `checked`.
  expect(await settings().attribute(SETTINGS.darkRow, 'checkable')).toBe('true')
  expect(await settings().darkChecked()).toBe(false)
  expect(await settings().textOf(SETTINGS.guest)).toBe('Você está jogando como convidado. Entre com Google para guardar seu progresso.')
  expect(await settings().labelOf(SETTINGS.google)).toBe('Entrar com Google')
  expect(await settings().count(SETTINGS.logout)).toBe(0)
  expect(await settings().count(SETTINGS.account)).toBe(0)
})

When('the player goes back from the settings screen', async () => {
  await settings().tap(SETTINGS.back)
})

// ---- 8.2 Turning dark mode on applies at once and survives an app restart

When('the player toggles dark mode', async function () {
  const before = await settings().darkChecked()
  await settings().tap(SETTINGS.darkRow)
  await driver.waitUntil(async () => (await settings().darkChecked()) !== before, {
    timeout: 5000, interval: 250, timeoutMsg: 'dark mode switch did not change within 5000ms',
  })
  this.darkToggles = (this.darkToggles ?? 0) + 1
})

Then(/^dark mode is (on|off)$/, async function (state) {
  expect(await settings().darkChecked()).toBe(state === 'on')
  await evidence(`8.2-dark-${state}-${this.darkToggles ?? 0}`)
})

When('the app is killed and reopened and the player opens the settings screen', async () => {
  await driver.execute('mobile: terminateApp', { appId: env.app.appPackage })
  await launchApp(driver)
  expect(await waitForStartScreen(driver)).toBe('home_text_title')
  const home = new HomePage(driver)
  await home.waitUntilLoaded()
  await home.tap(SETTINGS.open)
  await settings().waitUntilLoaded()
})

// ---- 8.3 Dismissing the Google sheet from the settings screen keeps the guest and logs the cancel

When('the player opens the Google sign-in from the settings screen and dismisses it', async () => {
  await openAndDismissGoogleSheet(SETTINGS.google)
})

Then('the settings screen still shows the guest account section with no notice', async () => {
  await settings().waitUntilLoaded()
  await expectNoNoticeFor()
  expect(await settings().textOf(SETTINGS.guest)).toBe('Você está jogando como convidado. Entre com Google para guardar seu progresso.')
  expect(await settings().labelOf(SETTINGS.google)).toBe('Entrar com Google')
  expect(await settings().count(SETTINGS.account)).toBe(0)
})

// ---- 8.4 The settings screen shows the installed app version in four parts (T-008)

Then('the settings screen shows the installed app version in four parts', async () => {
  const versionName = installedVersionName()
  // `[R-VERSION]` (app, T-008): MAJOR.MINOR.PATCH.BUILD.
  expect(versionName).toMatch(/^\d+\.\d+\.\d+\.\d+$/)
  await settings().scrollUntilVisible(SETTINGS.version)
  expect(await settings().textOf(SETTINGS.version)).toBe(`Salve o Boneco · versão ${versionName}`)
})
