import { When, Then } from '@wdio/cucumber-framework'
import { expect, driver } from '@wdio/globals'
import { OfflinePage, OFFLINE } from '../pages/OfflinePage.js'
import { HomePage, HOME } from '../pages/HomePage.js'
import { GamePage, GAME } from '../pages/GamePage.js'
import { disableNetwork, restoreNetwork } from '../support/device.js'
import { launchApp } from '../support/appLifecycle.js'
import { loadEnv } from '../support/loadEnv.js'

const env = loadEnv()
const offline = () => new OfflinePage(driver)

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
  expect(await offline().textOf(OFFLINE.footer)).toBe('Treino sem internet chega numa próxima versão.')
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
