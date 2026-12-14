import { Given, When, Then } from '@wdio/cucumber-framework'
import { expect, driver } from '@wdio/globals'
import { HomePage } from '../pages/HomePage.js'
import { GamePage, GAME } from '../pages/GamePage.js'
import { ResultPage, RESULT } from '../pages/ResultPage.js'
import { RankingPage, RANKING, LOGIN_DIALOG } from '../pages/RankingPage.js'
import { DailyCard, DAILY } from '../pages/DailyCard.js'
import { QaAccountService } from '../services/QaAccountService.js'

const home = () => new HomePage(driver)
const card = () => new DailyCard(driver)
const game = () => new GamePage(driver)
const result = () => new ResultPage(driver)
const ranking = () => new RankingPage(driver)

// Least frequent letters in Portuguese first (same order as 2.3): a miss comes fast, a win practically never.
const RARE_FIRST = 'kwyxqjzhfgvbpdlctmnusrioea'.split('')
const BADGE = 'Palavra do dia · ×2'

async function playUntilOver(world) {
  for (const letter of RARE_FIRST) {
    const outcome = await game().guess(letter)
    world.guesses.push(outcome)
    if (outcome.ended) break
  }
  await result().waitUntilLoaded()
}

async function expectLostDailyResult() {
  expect(await result().textOf(RESULT.dailyBadge)).toBe(BADGE)
  expect(await result().textOf(RESULT.title)).toBe('Não foi dessa vez')
  expect(await result().textOf(RESULT.total)).toBe('0')
  expect(await result().count(RESULT.dailyMultiplier)).toBe(0) // ×2 row only on a win
  expect(await result().count(RESULT.dailyRank)).toBe(0) // no position when lost
  await result().scrollUntilVisible(RESULT.dailyPosition)
  expect(await result().textOf(RESULT.dailyPosition)).toMatch(/^Você não pontuou hoje/)
  await result().scrollUntilVisible(RESULT.ranking)
  expect(await result().labelOf(RESULT.ranking)).toBe('Ver ranking')
  expect(await result().count(RESULT.next)).toBe(0) // "Ver ranking" replaces "Próxima palavra"
  const server = await QaAccountService.dailyStatus()
  expect({ state: server.state, won: server.won }).toEqual({ state: 'done', won: false })
}

// ---- shared

When('the player opens the word of the day', async function () {
  this.guesses = []
  await home().waitUntilLoaded()
  await card().open()
})

// ---- 5.1 A signed-in account sees the word of the day available on the home screen

Then('the word of the day card is available', async () => {
  await card().waitUntilShown()
  expect(await card().textOf(DAILY.title)).toBe(BADGE)
  expect(await card().textOf(DAILY.state)).toBe('Uma tentativa. Troca à meia-noite.')
  expect(await card().labelOf(DAILY.button)).toBe('Jogar agora')
  expect(await card().count(DAILY.position)).toBe(0)
  expect(await card().count(DAILY.retry)).toBe(0)
  expect((await QaAccountService.dailyStatus()).state).toBe('available')
})

// ---- 5.2 Leaving the word of the day after a miss shows it in progress on the home screen

Then('the game shows the word of the day badge', async () => {
  await game().waitUntilLoaded()
  expect(await game().textOf(DAILY.gameBadge)).toBe(BADGE)
  expect(await game().textOf(GAME.title)).toBe('Partida')
})

When('the player guesses letters until one misses', async function () {
  for (const letter of RARE_FIRST) {
    const outcome = await game().guess(letter)
    this.guesses.push(outcome)
    if (outcome.ended) throw new Error(`the word of the day ended on "${letter}" before a single miss`)
    if (outcome.errorsAfter < outcome.errorsBefore) {
      this.errorsLeft = outcome.errorsAfter
      return
    }
  }
  throw new Error('no letter missed the word of the day')
})

When('the player leaves the word of the day', async () => {
  await game().tapBack()
  await home().waitUntilLoaded()
})

Then('the word of the day card shows it in progress with the errors left', async function () {
  await card().waitUntilShown()
  const state = (n) => `${n} ${n === 1 ? 'erro restante' : 'erros restantes'}. Vale até a meia-noite.`
  // Home refreshes quietly when shown again: wait for the card to leave "available" (`R-WAIT`).
  await driver.waitUntil(async () => (await card().labelOf(DAILY.button).catch(() => '')) === 'Continuar', {
    timeout: 15000, interval: 500, timeoutMsg: 'the word of the day card did not switch to "Continuar" in 15000ms',
  })
  expect(await card().textOf(DAILY.state)).toBe(state(this.errorsLeft))
  const server = await QaAccountService.dailyStatus()
  expect({ state: server.state, errorsLeft: server.errorsLeft }).toEqual({ state: 'in_progress', errorsLeft: this.errorsLeft })
})

// ---- 5.3 Losing the word of the day shows its result, the daily ranking and the card done

// "the player keeps guessing letters until the game is over" is the shared 2.3 step (2.game.steps.js).

Then('the daily result says the word of the day was lost with 0 points', async function () {
  await expectLostDailyResult()
  this.word = await result().textOf(RESULT.word)
})

When('the player opens the ranking from the daily result', async () => {
  await result().scrollUntilVisible(RESULT.ranking)
  await result().tap(RESULT.ranking)
  await ranking().waitUntilLoaded()
})

Then('the ranking opens on the daily tab', async () => {
  expect(await ranking().textOf(RANKING.title)).toBe('Ranking')
  expect(await ranking().selected(RANKING.tabDaily)).toBe(true)
  expect(await ranking().selected(RANKING.tabOverall)).toBe(false)
})

When('the player goes back from the ranking', async () => {
  await ranking().tap(RANKING.back)
  await home().waitUntilLoaded()
})

Then('the word of the day card says it is done without points', async function () {
  await card().waitUntilShown()
  await driver.waitUntil(async () => (await card().textOf(DAILY.title).catch(() => '')) === 'Palavra do dia feita', {
    timeout: 15000, interval: 500, timeoutMsg: 'the word of the day card did not switch to "Palavra do dia feita" in 15000ms',
  })
  expect(await card().textOf(DAILY.state)).toMatch(new RegExp(`^${this.word} · não pontuou\\.`))
  expect(await card().count(DAILY.button)).toBe(0)
  expect(await card().count(DAILY.position)).toBe(0)
})

// ---- 5.4 Tapping the finished word of the day opens its result directly

Given('the player has lost the word of the day and gone back home', async function () {
  this.guesses = []
  await home().waitUntilLoaded()
  await card().open()
  await game().waitUntilLoaded()
  await playUntilOver(this)
  this.word = await result().textOf(RESULT.word)
  await result().tapHome()
  await home().waitUntilLoaded()
})

Then('the daily result of the lost word of the day is shown with no keyboard', async function () {
  await result().waitUntilLoaded()
  expect(await result().count(GAME.key('a'))).toBe(0)
  expect(await result().textOf(RESULT.word)).toBe(this.word)
  await expectLostDailyResult()
})

// ---- 5.5 A guest tapping the word of the day gets the login dialog and can dismiss it

Then('the word of the day card is locked for the guest', async () => {
  await card().waitUntilShown()
  expect(await card().textOf(DAILY.title)).toBe('Palavra do dia · pontos em dobro')
  expect(await card().textOf(DAILY.state)).toBe('Entre com Google para jogar e aparecer no ranking.')
  expect(await card().count(DAILY.button)).toBe(0)
})

When('the guest taps the word of the day card', async () => {
  await card().open()
  await home().waitForVisible(LOGIN_DIALOG.title)
})
