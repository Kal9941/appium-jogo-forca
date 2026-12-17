import { Given, When, Then } from '@wdio/cucumber-framework'
import { expect, driver } from '@wdio/globals'
import { HomePage, HOME } from '../pages/HomePage.js'
import { GamePage, GAME } from '../pages/GamePage.js'
import { BasePage } from '../pages/BasePage.js'
import { SupabaseService } from '../services/SupabaseService.js'
import { QaAccountService, qaCredentials } from '../services/QaAccountService.js'
import { launchWithExtras } from '../support/appLifecycle.js'
import { PointsPage } from '../pages/PointsPage.js'
import { SettingsPage, SETTINGS } from '../pages/SettingsPage.js'
import { NicknameDialog, NICKNAME } from '../pages/NicknameDialog.js'
import { disableNetwork } from '../support/device.js'

const home = () => new HomePage(driver)
const game = () => new GamePage(driver)

// Intentionally invalid input (`[R-POM]` exception): never the real QA password.
const WRONG_PASSWORD = 'wrong-password-for-qa-test'
// Fixed test data from the db (`bd-jogo-forca/.agents/PROJECT_CONTEXT.md` §9, S-001): the QA list starts
// with `BALÃO` in the `Teste QA` category.
const QA_CATEGORY = 'Teste QA'
const QA_FIRST_WORD_LENGTH = 5
const NOTICE_ERROR = 'notice_error'
const NOTICE_SUCCESS = 'notice_success'
const NOTICE_OFFLINE = 'notice_offline'
// Account UI (app `PROJECT_CONTEXT.md` §10.1, §10.9, §10.8; T-004 moved by T-005: the account and
// sign-out live only in Settings). Tags removed by T-005 are checked absent where they used to be.
const REMOVED = {
  homeAccount: 'home_text_account',
  pointsCard: 'points_card_account',
  pointsLogout: 'points_button_logout',
}
const HOME_GOOGLE = 'home_button_google'
const LOGOUT = {
  dialog: 'logout_dialog',
  title: 'logout_text_title',
  body: 'logout_text_body',
  confirm: 'logout_button_confirm',
  cancel: 'logout_button_cancel',
}

// Notices sit on a container; the text lives in a child TextView (same as buttons). They last ~3.5 s:
// wait right after the action; persistent state is asserted in the following steps (`[R-AFP]`).
async function noticeText(tag) {
  const page = new BasePage(driver)
  await page.waitForVisible(tag, 20000)
  return page.labelOf(tag)
}

// Level the db assigns to a points total (`level_config`, highest `min_points` reached).
async function levelFor(points) {
  const levels = await SupabaseService.levelConfig()
  return levels.filter((l) => l.min_points <= points).pop()
}

// Home reloads after a QA command (sign out → sign in → profile): wait until the card shows `points`.
async function waitForHomePoints(points) {
  await home().waitUntilLoaded()
  await driver.waitUntil(async () => (await home().count(HOME.points)) > 0 && (await home().textOf(HOME.points)) === `${points} pts`, {
    timeout: 30000, interval: 1000, timeoutMsg: `home did not show ${points} pts within 30000ms`,
  }).catch(() => {})
}

// ---- shared

Given('the QA account has {int} points', async function (points) {
  const reset = await QaAccountService.resetPlayer(points)
  expect(reset.totalPoints).toBe(points)
  this.qaPoints = points
})

When('the app is launched with the QA login', async () => {
  const { email, password } = qaCredentials()
  await launchWithExtras(driver, { qa_email: email, qa_password: password })
})

Then('the home screen shows the QA account\'s level and {int} points', async (points) => {
  await waitForHomePoints(points)
  const level = await levelFor(points)
  expect(await home().textOf(HOME.points)).toBe(`${points} pts`)
  expect(await home().textOf(HOME.level)).toBe(`Nível ${level.level}`)
})

Then('the home screen shows a guest with 0 points', async () => {
  await waitForHomePoints(0)
  const [first] = await SupabaseService.levelConfig()
  expect(await home().textOf(HOME.points)).toBe('0 pts')
  expect(await home().textOf(HOME.level)).toBe(`Nível ${first.level}`)
  expect(await home().guestText()).toBe('Jogando como convidado')
})

// ---- 4.2 The QA account's first game is the first fixed test word

Then('the game shows the test category and a five-letter hidden word', async function () {
  expect(this.game.category).toBe(`Categoria: ${QA_CATEGORY}`)
  expect(GamePage.hiddenCount(this.game.word)).toBe(QA_FIRST_WORD_LENGTH)
})

Then('each guess revealed letters without costing an error', async function () {
  expect(this.guesses.length).toBeGreaterThan(0)
  for (const g of this.guesses) {
    expect({ letter: g.letter, ended: g.ended, errors: g.errorsAfter, revealed: g.hiddenAfter < g.hiddenBefore })
      .toEqual({ letter: g.letter, ended: false, errors: g.errorsBefore, revealed: true })
  }
  expect(await game().keyEnabled('b')).toBe(false)
})

// ---- 4.3 Relaunching with the QA guest extra starts a fresh guest

When('the app is relaunched with the QA guest extra', async () => {
  await launchWithExtras(driver, { qa_guest: 'true' })
})

// ---- 4.4 A wrong QA password shows the error notice and continues as a guest

When('the app is launched with the QA login and a wrong password', async () => {
  const { email } = qaCredentials()
  await launchWithExtras(driver, { qa_email: email, qa_password: WRONG_PASSWORD })
})

// The notice lasts ~3.5 s: wait for it right after the launch; the persistent state (guest Home) is
// asserted in the next step (`[R-AFP]`).
Then('the QA login error notice is shown', async () => {
  const page = new BasePage(driver)
  await page.waitForVisible(NOTICE_ERROR, 20000)
  // The tag sits on the notice container; its text lives in a child TextView (same as buttons).
  expect(await page.labelOf(NOTICE_ERROR)).toBe('Não deu pra entrar na conta de teste: tente de novo.')
})

// ---- 4.5 A signed-in account sees its account only in the settings screen

Then('the home screen shows no account footer and no Google button', async () => {
  await home().scrollToEnd()
  expect(await home().count(HOME.pointsButton)).toBe(1) // sentinel: the lower part of Home is in the tree
  expect(await home().count(HOME.guest)).toBe(0)
  expect(await home().count(REMOVED.homeAccount)).toBe(0)
  expect(await home().count(HOME_GOOGLE)).toBe(0)
})

Then('the points screen shows no account card and no sign-out button', async () => {
  const points = new PointsPage(driver)
  await points.waitUntilLoaded()
  // Scroll to the end of the screen before asserting absence (the card used to sit below the fold).
  await points.scrollUntilVisible('points_text_how')
  expect(await points.count(REMOVED.pointsCard)).toBe(0)
  expect(await points.count(REMOVED.pointsLogout)).toBe(0)
})

Then('the settings screen shows the signed-in account and the sign-out button', async () => {
  const settings = new SettingsPage(driver)
  expect(await settings.count(SETTINGS.account)).toBe(1)
  expect(await settings.textOf(SETTINGS.accountState)).toBe('Conta Google conectada')
  expect(await settings.labelOf(SETTINGS.logout)).toBe('Sair da conta')
  expect(await settings.count(SETTINGS.guest)).toBe(0)
  expect(await settings.count(SETTINGS.google)).toBe(0)
})

// ---- 4.6 / 4.7 / 4.8 sign-out dialog (from Settings)

When('the player taps the sign-out button', async () => {
  const settings = new SettingsPage(driver)
  await settings.waitUntilLoaded()
  await settings.tap(SETTINGS.logout)
  await settings.waitForVisible(LOGOUT.title)
})

Then('the sign-out dialog asks to confirm', async () => {
  const page = new BasePage(driver)
  expect(await page.textOf(LOGOUT.title)).toBe('Sair da conta?')
  expect(await page.textOf(LOGOUT.body)).toBe('Você volta a jogar como um convidado novo. Seu progresso continua salvo na conta Google.')
  expect(await page.labelOf(LOGOUT.confirm)).toBe('Sair')
  expect(await page.labelOf(LOGOUT.cancel)).toBe('Ficar')
})

When('the player chooses to stay', async () => {
  await new BasePage(driver).tap(LOGOUT.cancel)
})

When('the player confirms the sign-out', async () => {
  await new BasePage(driver).tap(LOGOUT.confirm)
})

Then('the sign-out dialog is closed and the account is still signed in', async () => {
  const settings = new SettingsPage(driver)
  await settings.waitForGone(LOGOUT.title)
  expect(await settings.count(LOGOUT.title)).toBe(0)
  expect(await settings.textOf(SETTINGS.title)).toBe('Configurações')
  expect(await settings.textOf(SETTINGS.accountState)).toBe('Conta Google conectada')
  // After a failed sign-out the button leaves its loading state and recomposes: read its label once it
  // settles (`R-WAIT`, explicit exit condition), then assert.
  let label = ''
  await driver.waitUntil(async () => {
    label = await settings.labelOf(SETTINGS.logout).catch(() => '')
    return label === 'Sair da conta'
  }, { timeout: 10000, interval: 500 }).catch(() => {})
  expect(label).toBe('Sair da conta')
})

Then('the signed-out notice is shown', async () => {
  expect(await noticeText(NOTICE_SUCCESS)).toBe('Você saiu da conta.')
})

Then('the home screen offers the Google sign-in', async () => {
  expect(await home().labelOf(HOME_GOOGLE)).toBe('Entrar com Google')
})

When('the device loses its connection', async () => {
  await disableNetwork(driver)
})

Then('the offline notice is shown', async () => {
  expect(await noticeText(NOTICE_OFFLINE)).toBe('Sem conexão. Tente de novo.')
})

// ---- 4.9 / 8.3 Dismissing the Google sheet keeps the guest and logs the cancel (T-006)

const GOOGLE_SHEET_PACKAGE = 'com.google.android.gms'
const NOTICES = ['notice_success', 'notice_info', 'notice_offline', 'notice_error']

// Opens the Credential Manager sheet (system UI) from `tag`, waits until it is in front, dismisses it with
// BACK and waits until the app is in front again. Clears the logcat buffer first so only this attempt's
// lines are read afterwards (Appium `getLogs('logcat')` returns the lines since the last call).
export async function openAndDismissGoogleSheet(tag) {
  await driver.getLogs('logcat')
  const page = new BasePage(driver)
  await page.tap(tag)
  await driver.waitUntil(async () => (await driver.getCurrentPackage()) === GOOGLE_SHEET_PACKAGE, {
    timeout: 20000, interval: 500, timeoutMsg: `Google sheet (${GOOGLE_SHEET_PACKAGE}) not in front 20000ms after tapping ${tag}`,
  })
  await driver.back()
  await driver.waitUntil(async () => (await driver.getCurrentPackage()) !== GOOGLE_SHEET_PACKAGE, {
    timeout: 10000, interval: 500, timeoutMsg: 'Google sheet still in front 10000ms after BACK',
  })
}

// "Never shows a notice": sentinel with an observation window (`[R-AFP]`), a cancel stays silent.
export async function expectNoNoticeFor(ms = 4000) {
  const page = new BasePage(driver)
  const end = Date.now() + ms
  while (Date.now() < end) {
    for (const tag of NOTICES) expect({ tag, count: await page.count(tag) }).toEqual({ tag, count: 0 })
    await driver.pause(500) // polling interval inside a loop with an explicit exit condition (`R-WAIT`)
  }
}

When('the player opens the Google sign-in from the home screen and dismisses it', async () => {
  await home().waitUntilLoaded()
  await openAndDismissGoogleSheet(HOME_GOOGLE)
})

Then('the guest home screen is unchanged with no notice', async () => {
  await home().waitUntilLoaded()
  await expectNoNoticeFor()
  expect(await home().guestText()).toBe('Jogando como convidado')
  expect(await home().textOf(HOME.points)).toBe('0 pts')
  expect(await home().labelOf(HOME_GOOGLE)).toBe('Entrar com Google')
})

Then('the app logged the Google sheet cancel', async () => {
  const lines = (await driver.getLogs('logcat')).map((e) => e.message).filter((m) => m.includes('google credential ->'))
  expect(lines.length).toBeGreaterThan(0)
  const last = lines[lines.length - 1]
  expect(last).toContain('GetCredentialCancellationException')
  expect(last).toContain('TYPE_USER_CANCELED')
  expect(last.slice(last.indexOf('google credential')).length).toBeLessThanOrEqual(200)
})

// ---- 4.10 Choosing a nickname rejects an invalid and a taken name and saves a free one (T-007)

// Taken by another dev account (stated by the app in `T-007`; not suite data — if it frees up, the scenario
// fails on the "taken" step and needs a new fixed name from the db, `S-NNN`).
const TAKEN_NICKNAME = 'kal_9'
const SETTINGS_NICKNAME = { button: 'settings_button_nickname', text: 'settings_text_nickname' }

// A free nickname per run (3–16 chars: letters, digits, dot, underscore): the QA account never collides
// with its own name from a previous run. Always an obvious test name (`qa_teste_…`): it shows in the `dev`
// ranking next to real players (operator decision, `T-008` item 3, 2026-12-14).
export const freeNickname = () => `qa_teste_${Date.now().toString(36).slice(-6)}`

const dialog = () => new NicknameDialog(driver)

When('the player opens the nickname dialog from the settings screen', async () => {
  const settings = new SettingsPage(driver)
  await settings.waitUntilLoaded()
  await settings.tap(SETTINGS_NICKNAME.button)
  await dialog().waitUntilOpen()
})

When('the player submits the nickname {string}', async (name) => {
  await dialog().submit(name)
})

When('the player submits a nickname taken by another account', async () => {
  await dialog().submit(TAKEN_NICKNAME)
})

When('the player submits a free nickname', async function () {
  this.nickname = freeNickname()
  await dialog().submit(this.nickname)
})

async function expectNicknameError(text) {
  await dialog().waitForVisible(NICKNAME.error)
  expect(await dialog().labelOf(NICKNAME.error)).toBe(text)
  expect(await dialog().count(NICKNAME.field)).toBe(1) // dialog stays open
}

Then('the nickname dialog shows the invalid nickname error', async () => {
  await expectNicknameError('Use 3 a 16 caracteres: letras, números, ponto ou _.')
})

Then('the nickname dialog shows the taken nickname error', async () => {
  await expectNicknameError('Esse apelido já está em uso.')
})

Then('the nickname saved notice is shown', async () => {
  expect(await noticeText(NOTICE_SUCCESS)).toBe('Apelido salvo.')
})

Then('the settings screen shows the new nickname', async function () {
  const settings = new SettingsPage(driver)
  await settings.waitForGone(NICKNAME.field)
  expect(await settings.count(NICKNAME.field)).toBe(0)
  // The row recomposes after the save (stale element on a direct read, regression 2026-12-17): poll the
  // label and assert the last value read, never a second read (`R-WAIT`, §3.5).
  let shown = ''
  await driver.waitUntil(async () => {
    shown = await settings.labelOf(SETTINGS_NICKNAME.text).catch(() => shown)
    return shown === this.nickname
  }, { timeout: 10000, interval: 500 }).catch(() => {})
  expect(shown).toBe(this.nickname)
})

Then('the home screen says the player plays with the new nickname', async function () {
  await home().waitUntilLoaded()
  expect(await home().labelOf('home_text_nickname')).toBe(`Jogando como ${this.nickname}`)
  expect(await home().count('home_button_nickname')).toBe(0)
})

// ---- 4.11 A guest with no points signs in with the device's Google account (T-008 item 4)

// The Credential Manager sheet is system UI (`com.google.android.gms`): no app tag, so its own resource-ids
// (dump 2026-12-14). The first account row is the device's Google account — never an email in the suite.
const GOOGLE_ACCOUNT_ROW = 'id=com.google.android.gms:id/account_name'

When('the guest with 0 points signs in with the device\'s Google account from the home screen', async () => {
  await home().waitUntilLoaded()
  expect(await home().textOf(HOME.points)).toBe('0 pts')
  await home().scrollUntilVisible(HOME_GOOGLE)
  await home().tap(HOME_GOOGLE)
  await driver.waitUntil(async () => (await driver.getCurrentPackage()) === GOOGLE_SHEET_PACKAGE, {
    timeout: 20000, interval: 500, timeoutMsg: `Google sheet (${GOOGLE_SHEET_PACKAGE}) not in front 20000ms after tapping ${HOME_GOOGLE}`,
  })
  const account = await driver.$(GOOGLE_ACCOUNT_ROW)
  await account.waitForDisplayed({ timeout: 15000 })
  await account.click()
  await driver.waitUntil(async () => (await driver.getCurrentPackage()) !== GOOGLE_SHEET_PACKAGE, {
    timeout: 30000, interval: 500, timeoutMsg: 'Google sheet still in front 30000ms after picking the account',
  })
})

Then('the account connected notice is shown', async () => {
  expect(await noticeText(NOTICE_SUCCESS)).toBe('Conta conectada.')
})

// Home scrolls since `T-009`: scroll to the bottom buttons first, or "no Google button" would be vacuous.
Then('the home screen has no Google button', async () => {
  await home().waitUntilLoaded()
  await home().scrollToEnd()
  expect(await home().count(HOME.pointsButton)).toBe(1) // sentinel: the lower part of Home is in the tree
  expect(await home().count(HOME_GOOGLE)).toBe(0)
  expect(await home().count(HOME.guest)).toBe(0)
})

// ---- 4.12 The nickname filter refuses disguised blocked words and accepts an ordinary name with dots (T-015)

// db `F-010` (behind `set_nickname`, error JF014): same dialog error as any blocked word.
Then('the nickname dialog shows the not allowed nickname error', async () => {
  await expectNicknameError('Esse apelido não é permitido. Escolha outro.')
})

// False-hit guard (T-015 item 2): ordinary words joined by dots must save. Still an obvious test name
// (operator decision, T-008 item 3) and unique per run; at most 16 chars. A refusal here is a filter false
// hit: the failure message carries the name for the finding (`[R-FINDING]`), never a retry.
When('the player submits a free ordinary nickname with dots', async function () {
  this.nickname = `qa.ana.paula.${Date.now().toString(36).slice(-3)}`
  await dialog().submit(this.nickname)
  console.log(`4.12 ordinary nickname submitted: ${this.nickname}`)
})
