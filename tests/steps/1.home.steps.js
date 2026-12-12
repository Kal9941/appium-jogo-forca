import { Given, Then } from '@wdio/cucumber-framework'
import { expect, driver } from '@wdio/globals'
import { HomePage, HOME } from '../pages/HomePage.js'
import { SupabaseService } from '../services/SupabaseService.js'

const home = () => new HomePage(driver)

// ---- 1.1 A new guest sees the home screen at the first level with no points

Given('the app is open on the home screen', async () => {
  await home().waitUntilLoaded()
})

Then('the home screen shows the game title and subtitle', async () => {
  expect(await home().textOf(HOME.title)).toBe('Salve o Boneco')
  expect(await home().textOf(HOME.subtitle)).toBe('Adivinhe a palavra antes que o boneco suma.')
})

Then('the home screen says the player is a guest', async () => {
  expect(await home().textOf(HOME.guest)).toBe('Jogando como convidado')
})

// Every scenario starts with a cleared app, i.e. a brand-new anonymous guest: 0 points, the lowest level,
// and the threshold of the next level read from the real `level_config` (never a literal, `[R-POM]`).
Then('the progress card shows the first level with 0 points and the points missing for the next level', async () => {
  const [first, second] = await SupabaseService.levelConfig()
  expect(first.min_points).toBe(0)
  expect(await home().textOf(HOME.level)).toBe(`Nível ${first.level}`)
  expect(await home().textOf(HOME.points)).toBe('0 pts')
  expect(await home().textOf(HOME.missing)).toBe(`Faltam ${second.min_points} pts para o nível ${second.level}`)
  expect(await home().count(HOME.retry)).toBe(0)
})

Then('the play and points buttons are enabled', async () => {
  expect(await home().isEnabled(HOME.play)).toBe(true)
  expect(await home().isEnabled(HOME.pointsButton)).toBe(true)
})
