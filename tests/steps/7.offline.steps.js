import { When, Then } from '@wdio/cucumber-framework'
import { expect, driver } from '@wdio/globals'
import { OfflinePage, OFFLINE } from '../pages/OfflinePage.js'
import { HomePage, HOME } from '../pages/HomePage.js'
import { GamePage, GAME, HINT_DIALOG } from '../pages/GamePage.js'
import { ResultPage, RESULT } from '../pages/ResultPage.js'
import { practiceCandidates } from '../support/practicePack.js'
import { disableNetwork, restoreNetwork, shell } from '../support/device.js'
import { launchApp } from '../support/appLifecycle.js'
import { loadEnv } from '../support/loadEnv.js'

const env = loadEnv()
const offline = () => new OfflinePage(driver)
const game = () => new GamePage(driver)
const result = () => new ResultPage(driver)

// ---- 7.1 Opening the app without a connection shows the offline screen and retry recovers it

When('the device loses its connection and the app is reopened', async () => {
  await disableNetwork(driver)
  await driver.execute('mobile: terminateApp', { appId: env.app.appPackage })
  await launchApp(driver)
})

Then('the offline screen is shown with its title, retry button and footer', async () => {
  await offline().waitUntilLoaded()
  expect(await offline().textOf(OFFLINE.title)).toBe('Sem conexão')
  expect(await offline().labelOf(OFFLINE.retry)).toBe('Tentar de novo')
  expect(await offline().labelOf(OFFLINE.practice)).toBe('Treinar sem internet') // R3-01, `T-011`
  expect(await offline().textOf(OFFLINE.footer)).toBe('No treino as palavras não valem pontos nem entram no ranking.')
  expect(await offline().count(HOME.progressCard)).toBe(0)
})

// The network may take a while to be usable again (AGENTS.md §10): retry is tapped again while the offline
// screen comes back, with an explicit exit condition (`R-WAIT`).
When('the connection returns and the player taps retry', async function () {
  await restoreNetwork(driver)
  // Retry reopens the screen that failed (app §10.3): Home in 7.1, Game in 7.2.
  const target = this.offlineFrom === 'game' ? GAME.word : HOME.progressCard
  await driver.waitUntil(async () => {
    if ((await offline().count(target)) > 0) return true
    if ((await offline().count(OFFLINE.retry)) > 0) await offline().tap(OFFLINE.retry)
    return false
  }, { timeout: 60000, interval: 4000, timeoutMsg: 'screen that failed not back 60000ms after the connection returned' })
})

// ---- 7.2 Starting a game without a connection shows the offline screen and retry opens the game

When('the device loses its connection and the player starts a game', async function () {
  await disableNetwork(driver)
  await new HomePage(driver).tapPlay()
  this.offlineFrom = 'game'
})

Then('the game screen is shown', async () => {
  const game = new GamePage(driver)
  await game.waitUntilLoaded()
  expect(await game.textOf(GAME.title)).toBe('Partida')
  expect(await game.count(OFFLINE.title)).toBe(0)
})

// ---- 7.3–7.6 Offline practice (app R3-01 + pack B-007, `T-011`/`T-012`)
// The practice Result reads the system's VALIDATED flag, which the per-package firewall leaves on: these
// scenarios turn the phone's radios off (`disableNetwork({ radios: true })`, USB phone or AVD only).
// The word is identified by its free first hint in the pack read from the APK under test (practicePack.js).

const PRACTICE_BADGE = 'Treino · sem pontos'
const RARE_FIRST = 'kwyxqjzhfgvbpdlctmnusrioea'.split('')
// Keyboard letters of a word: accents and cedilla fold to the base key (Ç → C, Ã → A).
const baseLetters = (word) => [...new Set(word.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z]/g, ''))]

When('the device loses its whole network and the app is reopened', async () => {
  await disableNetwork(driver, { radios: true })
  await driver.execute('mobile: terminateApp', { appId: env.app.appPackage })
  await launchApp(driver)
  await offline().waitUntilLoaded()
})

When('the player starts practicing', async function () {
  await offline().tap(OFFLINE.practice)
  await game().waitUntilLoaded()
  this.practiceHints = 0
})

Then('the practice game shows its badge and title without a level', async () => {
  expect(await game().textOf(GAME.practiceBadge)).toBe(PRACTICE_BADGE)
  expect(await game().textOf(GAME.title)).toBe('Treino')
  expect(await game().count(GAME.level)).toBe(0)
  expect(await game().labelOf(GAME.hintButton)).toBe('Dica grátis')
  expect(await game().errorsLeft()).toBe(5)
})

// Free hint: shown at once, never through `hint_dialog`.
async function takeFreeHint(world) {
  const index = world.practiceHints
  await game().tap(GAME.hintButton)
  await game().waitForVisible(GAME.hint(index))
  expect(await game().count(HINT_DIALOG.dialog)).toBe(0)
  world.practiceHints++
  return game().textOf(GAME.hint(index))
}

When('the player uses every free hint', async function () {
  this.wordLength = GamePage.hiddenCount(await game().wordDescription())
  this.hintTexts = []
  while ((await game().count(GAME.hintNone)) === 0) {
    if (this.hintTexts.length >= 3) throw new Error('a 4th free hint was offered (the practice allows up to 3)')
    this.hintTexts.push(await takeFreeHint(this))
  }
})

Then('the free hints showed the pack word\'s hints in order and none is left', async function () {
  const category = (await game().textOf(GAME.category)).replace(/^Categoria: /, '')
  const words = practiceCandidates(category, this.wordLength, this.hintTexts)
  expect(words.length).toBeGreaterThan(0) // the hints shown are a pack word's hints, in order
  expect(this.hintTexts.length).toBe(words[0].hints.length)
  expect(await game().textOf(GAME.hintNone)).toBe('Sem mais dicas')
  expect(await game().count(HINT_DIALOG.dialog)).toBe(0)
  expect(await game().textOf(GAME.errorsLeft)).toBe('5 erros restantes') // a free hint costs no error
})

// Category + word length + free hints until a single pack word is left (first hints repeat in a category).
When('the player identifies the practice word by its free hints', async function () {
  const category = (await game().textOf(GAME.category)).replace(/^Categoria: /, '')
  const length = GamePage.hiddenCount(await game().wordDescription())
  const hints = []
  let words = []
  do {
    hints.push(await takeFreeHint(this))
    words = practiceCandidates(category, length, hints)
  } while (words.length > 1 && hints.length < 3)
  if (words.length !== 1) throw new Error(`practice pack: ${words.length} words in "${category}" (${length} letters) with hints ${JSON.stringify(hints)}`)
  this.practiceWord = words[0]
})

When('the player wins the practice word', async function () {
  for (const letter of baseLetters(this.practiceWord.word)) {
    if (!(await game().keyEnabled(letter))) continue
    if ((await game().guess(letter)).ended) break
  }
  await result().waitUntilLoaded()
})

When('the player loses the practice word', async function () {
  const inWord = new Set(baseLetters(this.practiceWord.word))
  for (const letter of RARE_FIRST.filter((l) => !inWord.has(l))) {
    if ((await game().guess(letter)).ended) break
  }
  await result().waitUntilLoaded()
})

async function expectPracticeResult(world, { won, errors }) {
  expect(await result().textOf(RESULT.practiceBadge)).toBe(PRACTICE_BADGE)
  expect(await result().textOf(RESULT.title)).toBe(won ? 'Acertou!' : 'Não foi dessa vez')
  expect(await result().textOf(RESULT.word)).toBe(world.practiceWord.word)
  expect(await result().textOf(RESULT.practiceErrors)).toBe(`${errors} de 5`)
  expect(await result().textOf(RESULT.practiceHints)).toBe(String(world.practiceHints))
  expect(await result().count(RESULT.pointsCard)).toBe(0)
  expect(await result().count(RESULT.level)).toBe(0)
  await result().scrollUntilVisible(RESULT.practiceNote)
  expect(await result().textOf(RESULT.practiceNote)).toBe('Treino não vale pontos. Com internet, a próxima vale.')
}

Then('the practice result shows a win with no errors and the hints used, without points', async function () {
  await expectPracticeResult(this, { won: true, errors: 0 })
})

Then('the practice result shows a loss with every error and the hints used, without points', async function () {
  await expectPracticeResult(this, { won: false, errors: 5 })
})

Then('the practice result offers the next word and leaving the practice', async () => {
  await result().scrollUntilVisible(RESULT.practiceExit)
  expect(await result().labelOf(RESULT.practiceNext)).toBe('Próxima palavra')
  expect(await result().labelOf(RESULT.practiceExit)).toBe('Sair do treino')
  expect(await result().count(RESULT.onlineCard)).toBe(0)
  expect(await result().count(RESULT.playOnline)).toBe(0)
})

// Two taps in a row on the same spot: the second must not hit the Offline screen's button underneath.
When('the player double taps leaving the practice', async () => {
  const el = await result().scrollUntilVisible(RESULT.practiceExit)
  const { x, y } = await el.getLocation()
  const { width, height } = await el.getSize()
  const point = { x: Math.round(x + width / 2), y: Math.round(y + height / 2) }
  await driver.execute('mobile: clickGesture', point)
  await driver.execute('mobile: clickGesture', point).catch(() => {})
})

When('the player goes back with the system button', async () => {
  await driver.back()
})

Then('the offline screen is shown and the practice is gone', async () => {
  await offline().waitUntilLoaded()
  expect(await offline().count(GAME.practiceBadge)).toBe(0)
  expect(await offline().count(RESULT.practiceBadge)).toBe(0)
  expect(await offline().labelOf(OFFLINE.practice)).toBe('Treinar sem internet')
})

When('the player misses one letter of the practice word', async function () {
  const inWord = new Set(baseLetters(this.practiceWord.word))
  const letter = RARE_FIRST.find((l) => !inWord.has(l))
  const outcome = await game().guess(letter)
  expect(outcome.errorsAfter).toBe(4)
  this.practiceErrors = 1
})

// The device's own network back, proven by a ping from the phone (`R-WAIT`), then the app's watcher.
When('the device gets its network back', async () => {
  await restoreNetwork(driver)
  await driver.waitUntil(async () => /1 received|1 packets received/.test(String(await shell(driver, 'ping', ['-c', '1', '-W', '2', '8.8.8.8']).catch(() => ''))), {
    timeout: 60000, interval: 2000, timeoutMsg: 'the phone had no network 60000ms after the radios came back',
  })
})

Then('the practice game is unchanged', async () => {
  expect(await game().textOf(GAME.practiceBadge)).toBe(PRACTICE_BADGE)
  expect(await game().textOf(GAME.title)).toBe('Treino')
  expect(await game().count(GAME.level)).toBe(0)
  expect(await game().textOf(GAME.errorsLeft)).toBe('4 erros restantes')
})

Then('the practice result shows a win with one error, the hints used and that the internet is back', async function () {
  await expectPracticeResult(this, { won: true, errors: 1 })
  await result().scrollUntilVisible(RESULT.playOnline)
  expect(await result().textOf(RESULT.onlineTitle)).toBe('A internet voltou')
  expect(await result().labelOf(RESULT.playOnline)).toBe('Jogar valendo pontos')
  expect(await result().labelOf(RESULT.practiceNext)).toBe('Continuar treinando')
  expect(await result().count(RESULT.practiceExit)).toBe(0)
})

When('the player plays online from the practice result', async () => {
  await result().tap(RESULT.playOnline)
  await game().waitUntilLoaded()
})

Then('a normal game with the level is shown', async () => {
  expect(await game().textOf(GAME.title)).toBe('Partida')
  expect(await game().textOf(GAME.level)).toMatch(/^Nível \d+ · \d+ pts$/)
  expect(await game().count(GAME.practiceBadge)).toBe(0)
})

When('the player goes back from the game', async () => {
  await game().tapBack()
})

Then('the home screen is shown with its progress', async () => {
  await new HomePage(driver).waitForVisible(HOME.progressCard, 20000)
  expect(await offline().count(OFFLINE.title)).toBe(0)
})
