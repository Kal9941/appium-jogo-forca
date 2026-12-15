import { Given, When, Then } from '@wdio/cucumber-framework'
import { expect, driver } from '@wdio/globals'
import { HomePage, HOME } from '../pages/HomePage.js'
import { RankingPage, RANKING, LOGIN_DIALOG } from '../pages/RankingPage.js'
import { QaAccountService } from '../services/QaAccountService.js'
import { freeNickname } from './4.account.steps.js'

const ranking = () => new RankingPage(driver)
const home = () => new HomePage(driver)

const DAILY_CAPTION = 'Palavra de hoje: quem acertou, depois menos erros, menos dicas e quem terminou antes. Zera à meia-noite.'
const WEEKLY_CAPTION = 'Pontos ganhos nesta semana, palavra do dia e bônus de sequência incluídos. Termina domingo às 23:59 e zera na segunda.'
const OVERALL_CAPTION = 'Pontos acumulados de todas as partidas, palavra do dia incluída.'

// Waits until `tab` is the selected one and its first load is over.
async function waitForTab(tab) {
  await driver.waitUntil(async () => ranking().selected(tab), {
    timeout: 10000, interval: 300, timeoutMsg: `${tab} not selected within 10000ms`,
  })
  await ranking().waitForGone(RANKING.loading, 20000)
}

// ---- shared

// Own state arranged through the db (`[R-DATA]`): points reset and a fresh nickname, so the ranking never
// opens the nickname dialog and never depends on another scenario's writes.
Given('the QA account has {int} points and a nickname', async function (points) {
  const reset = await QaAccountService.resetPlayer(points)
  expect(reset.totalPoints).toBe(points)
  this.nickname = freeNickname()
  const saved = await QaAccountService.setNickname(this.nickname)
  expect(saved.nickname).toBe(this.nickname)
  this.qaPoints = points
})

When('the player opens the ranking', async () => {
  await home().waitUntilLoaded()
  await home().tap(RANKING.open)
  await ranking().waitUntilLoaded()
})

When('the player switches to the overall ranking', async () => {
  await ranking().tap(RANKING.tabOverall)
  await waitForTab(RANKING.tabOverall)
})

// ---- 6.1 A signed-in account sees the daily and the overall ranking with its own row

Then('the daily ranking shows its caption, its list or empty text and the own row without a daily win', async () => {
  expect(await ranking().textOf(RANKING.title)).toBe('Ranking')
  expect(await ranking().selected(RANKING.tabDaily)).toBe(true)
  expect(await ranking().selected(RANKING.tabOverall)).toBe(false)
  expect(await ranking().labelOf(RANKING.caption)).toBe(DAILY_CAPTION)
  // Empty text XOR rows, matching what the db returns for the QA account right now.
  const server = await QaAccountService.ranking('daily')
  if (server.rows.length === 0) {
    expect(await ranking().labelOf(RANKING.empty)).toBe('Ninguém acertou a palavra de hoje ainda.')
    expect(await ranking().count(RANKING.row(1))).toBe(0)
  } else {
    expect(await ranking().count(RANKING.row(1))).toBe(1)
    expect(await ranking().count(RANKING.empty)).toBe(0)
  }
  // `qa_reset_player` deleted the QA games: no daily win, so no position.
  expect(server.me.position ?? null).toBe(null)
  expect(await ranking().count(RANKING.me)).toBe(1)
  expect(await ranking().labelOf(RANKING.meDetail)).toBe('Você ainda não pontuou hoje')
  expect(await ranking().count(RANKING.mePosition)).toBe(0)
})

Then('the overall ranking shows the own row with its position, nickname and {int} points', async function (points) {
  expect(await ranking().selected(RANKING.tabOverall)).toBe(true)
  expect(await ranking().selected(RANKING.tabDaily)).toBe(false)
  expect(await ranking().labelOf(RANKING.caption)).toBe(OVERALL_CAPTION)
  const server = await QaAccountService.ranking('overall')
  expect(server.me.nickname).toBe(this.nickname)
  expect(server.me.totalPoints).toBe(points)
  expect(typeof server.me.position).toBe('number')
  expect(await ranking().labelOf(RANKING.mePosition)).toContain(String(server.me.position))
  expect(await ranking().labelOf(RANKING.meName)).toBe(`${this.nickname} (você)`)
  expect(await ranking().labelOf(RANKING.meDetail)).toBe(`${points} pts`)
})

// ---- 6.2 Switching the ranking tabs quickly ends on the last tab tapped with its content

When('the player switches the ranking tabs quickly several times ending on the overall tab', async () => {
  // No wait between taps on purpose: the app must settle on the last tab tapped, never stuck loading.
  for (const tab of [RANKING.tabOverall, RANKING.tabDaily, RANKING.tabOverall, RANKING.tabDaily, RANKING.tabOverall]) {
    await ranking().tap(tab)
  }
  await waitForTab(RANKING.tabOverall)
  expect(await ranking().count(RANKING.loading)).toBe(0)
})

// ---- 6.3 A guest opening the ranking gets the login dialog and can dismiss it

When('the guest taps the ranking button', async () => {
  await home().waitUntilLoaded()
  await home().tap(RANKING.open)
  await home().waitForVisible(LOGIN_DIALOG.title)
})

Then('the login dialog invites the guest to sign in for the word of the day', async () => {
  expect(await home().textOf(LOGIN_DIALOG.title)).toBe('Entre para jogar a palavra do dia')
  expect(await home().textOf(LOGIN_DIALOG.body)).toBe('Com a conta Google seu progresso fica salvo e você entra no ranking com um apelido. Seu nome nunca aparece.')
  expect(await home().labelOf(LOGIN_DIALOG.confirm)).toBe('Entrar com Google')
  expect(await home().labelOf(LOGIN_DIALOG.cancel)).toBe('Agora não')
  expect(await home().count(RANKING.title)).toBe(0)
})

When('the guest dismisses the login dialog', async () => {
  await home().tap(LOGIN_DIALOG.cancel)
})

Then('the login dialog is closed and the guest stays on the home screen', async () => {
  await home().waitForGone(LOGIN_DIALOG.title)
  expect(await home().count(LOGIN_DIALOG.title)).toBe(0)
  expect(await home().count(RANKING.title)).toBe(0)
  // Home scrolls since `T-009` (word-of-the-day card): the guest footer can sit below the fold.
  await home().scrollUntilVisible(HOME.guest)
  expect(await home().textOf(HOME.guest)).toBe('Jogando como convidado')
})

// ---- 6.4 The weekly ranking sits between the daily and the overall tabs and survives a rotation (`T-013`)

Then('the ranking tabs are daily, weekly and overall in this order', async () => {
  const left = async (tab) => RankingPage.bounds(await ranking().attribute(tab, 'bounds')).l
  const [daily, weekly, overall] = [await left(RANKING.tabDaily), await left(RANKING.tabWeekly), await left(RANKING.tabOverall)]
  expect(daily).toBeLessThan(weekly)
  expect(weekly).toBeLessThan(overall)
  expect(await ranking().labelOf(RANKING.tabWeekly)).toBe('Semanal')
})

When('the player switches to the weekly ranking', async () => {
  await ranking().tap(RANKING.tabWeekly)
  await waitForTab(RANKING.tabWeekly)
})

Then('the weekly ranking shows its caption, its list or empty text and the own row without points this week', async () => {
  expect(await ranking().selected(RANKING.tabDaily)).toBe(false)
  expect(await ranking().selected(RANKING.tabOverall)).toBe(false)
  expect(await ranking().labelOf(RANKING.caption)).toBe(WEEKLY_CAPTION)
  const server = await QaAccountService.ranking('weekly')
  if (server.rows.length === 0) {
    expect(await ranking().labelOf(RANKING.empty)).toBe('Ninguém pontuou nesta semana ainda.')
    expect(await ranking().count(RANKING.row(1))).toBe(0)
  } else {
    expect(await ranking().count(RANKING.row(1))).toBe(1)
    expect(await ranking().count(RANKING.empty)).toBe(0)
  }
  // `qa_reset_player` deleted the QA games: no points this week, so no position.
  expect(server.me.position ?? null).toBe(null)
  expect(await ranking().count(RANKING.me)).toBe(1)
  expect(await ranking().labelOf(RANKING.meDetail)).toBe('Você ainda não pontuou nesta semana.')
  expect(await ranking().count(RANKING.mePosition)).toBe(0)
})

When('the device is rotated to landscape and back', async () => {
  try {
    await driver.setOrientation('LANDSCAPE')
    await driver.waitUntil(async () => (await driver.getOrientation()) === 'LANDSCAPE', { timeout: 10000, interval: 300 })
    await ranking().waitForVisible(RANKING.title)
    expect(await ranking().selected(RANKING.tabWeekly)).toBe(true)
  } finally {
    await driver.setOrientation('PORTRAIT')
  }
  await driver.waitUntil(async () => (await driver.getOrientation()) === 'PORTRAIT', { timeout: 10000, interval: 300 })
})

Then('the weekly ranking is still the selected tab', async () => {
  await ranking().waitForVisible(RANKING.title)
  await ranking().waitForGone(RANKING.loading, 20000)
  expect(await ranking().selected(RANKING.tabWeekly)).toBe(true)
  expect(await ranking().labelOf(RANKING.caption)).toBe(WEEKLY_CAPTION)
})
