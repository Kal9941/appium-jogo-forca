import { When, Then } from '@wdio/cucumber-framework'
import { expect, driver } from '@wdio/globals'
import { PointsPage, POINTS } from '../pages/PointsPage.js'
import { HomePage, HOME } from '../pages/HomePage.js'
import { SupabaseService } from '../services/SupabaseService.js'

const points = () => new PointsPage(driver)

// Word mix as the app writes it: non-zero shares only, and "dicas mais vagas" on levels that withhold a hint
// (`max_hints` below the first level's, db §6 D-15/D-17).
function expectedMix(level, firstLevel) {
  const parts = [['Fáceis', level.easy_pct], ['Médias', level.medium_pct], ['Difíceis', level.hard_pct]]
    .filter(([, pct]) => pct > 0)
    .map(([name, pct]) => `${name} ${pct}%`)
  if (level.max_hints < firstLevel.max_hints) parts.push('dicas mais vagas')
  return parts.join(' · ')
}

// ---- 3.1 A new guest sees every level with the first one current and how to earn points

When('the player opens the points and levels screen', async () => {
  await new HomePage(driver).tapPoints()
  await points().waitUntilLoaded()
})

Then('the points screen shows the first level with 0 points, the points missing and 0 words solved', async () => {
  const [first, second] = await SupabaseService.levelConfig()
  expect(await points().textOf(POINTS.title)).toBe('Pontos e níveis')
  expect(await points().textOf(POINTS.level)).toBe(`Nível ${first.level}`)
  expect(await points().textOf(POINTS.points)).toBe('0 pts')
  expect(await points().textOf(POINTS.missing)).toBe(`Faltam ${second.min_points} pts para o nível ${second.level} · 0 palavras acertadas`)
  expect(await points().count(POINTS.retry)).toBe(0)
})

Then('the points screen lists every level with its threshold, word mix and state', async () => {
  const levels = await SupabaseService.levelConfig()
  expect(levels.length).toBeGreaterThan(1)
  for (const level of levels) {
    const n = level.level
    expect(await points().textBelowFold(POINTS.badge(n))).toBe(String(n))
    expect(await points().textBelowFold(POINTS.rowTitle(n))).toBe(`Nível ${n} · ${level.min_points} pts`)
    expect(await points().textBelowFold(POINTS.mix(n))).toBe(expectedMix(level, levels[0]))
    // A new guest (0 points) is on the first level; every other level is still locked.
    expect(await points().textBelowFold(POINTS.state(n))).toBe(n === levels[0].level ? 'Atual' : 'Bloqueado')
  }
})

Then('the points screen explains how points are earned from the game rules', async () => {
  const rules = await SupabaseService.gameRules()
  const base = await SupabaseService.difficultyPoints()
  expect(await points().textBelowFold(POINTS.howTitle)).toBe('Como ganhar pontos')
  expect(await points().textBelowFold(POINTS.how)).toBe(
    `Fácil ${base.easy} · Média ${base.medium} · Difícil ${base.hard}, mais ${rules.error_bonus} por erro que sobrar. `
    + `Cada dica custa ${rules.hint_cost}. Errar a palavra vale 0, você nunca perde pontos.`,
  )
})

When('the player goes back from the points screen', async () => {
  await points().tapBack()
})

Then('the home screen is shown again', async () => {
  const home = new HomePage(driver)
  await home.waitUntilLoaded()
  expect(await home.textOf(HOME.title)).toBe('Salve o Boneco')
  expect(await home.count(POINTS.title)).toBe(0)
})
