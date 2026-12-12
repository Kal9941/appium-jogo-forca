# PROJECT_CONTEXT.md — Master Architecture and Domain Context · appium-jogo-forca

> **Updated:** 2026-12-12 · Working rules: `AGENTS.md` · Status, backlog, findings and the `T-NNN` queue: `ROADMAP.md` · History: `LOGS.md`.
> **How to read:** hot up to `<!-- end-hot -->` (§1–§5) plus §6.0 `[HOT]`; the rest is cold, opened on demand through the **Map** below. Numbering preserved.

## Reading map (on demand)
> **Hot** = §1–§5 + §6.0 (inventory index, `[HOT]`). **Cold** = §6.1+, §7, §8; open with `Grep` (scenario number, screen, tag).

| Section (cold) | What it answers | Read when |
|---|---|---|
| §6.1+ Scenario inventory | each scenario `<group>.<index>`, its tags, screens and app tags it touches | duplicates before creating; routing a `T-NNN`; impact of an app change |
| §7 Error categories | `errorHandler` categories and their first step | reading a failure log; adding a category |
| §8 Coverage matrix | app feature → scenario (`covered`/`pending`/`blocked`) | planning coverage (`[R-COVERAGE]`); a new app feature |

---

## 1. Overview and Canonical Count
End-to-end Appium suite of the Android hangman game `app-jogo-forca`, against the real Supabase `dev` database `bd-jogo-forca`. This suite is who tests the app (app `[R-APPIUMREQ]`): the app requests validations with `T-NNN`; the suite reports findings (`A-NNN`) and requests fixes from the app (`Q-NNN`) and test data from the db (`S-NNN`).

| Feature | Scenarios | Scope | Notes |
|---|---|---|---|
| `1.home.feature` | 1 | Home (guest) | |
| `2.game.feature` | 6 | Game, hints, loss, resume | win/score/level up wait for `S-001` |
| `3.levels.feature` | 1 | Points and levels | |
| `7.offline.feature` | 1 | Offline screen (R1) | `@offline` |
| **Total** | **9** | all `@wip` (awaiting operator sign-off) | first runs on the operator's phone, 2026-12-12 |

---

## 2. Technology Stack
- WebdriverIO + Cucumber (JavaScript, Node ≥ 18), Appium 2 + UiAutomator2, Android emulator (dedicated AVD). Same framework family as `appium-prime-visita-3` and `mobile-appium-cucumber-suite`.

---

## 3. Directory Structure
```text
appium-jogo-forca/
├── .agents/          ACF memory + generic skills + lint
├── .claude/skills/monitor-pedidos/   local skill: T received, Q/S answers
├── docs/apk/         APKs deposited by the app's session (+ MANIFEST.md, one line per APK with its SHA-256 in backticks); .apk not in git
├── scripts/check-db.mjs   `npm run db:check`: dev database reachable + anonymous sign-ins on
├── wdio.shared.conf.js    hooks: onPrepare (db check → APK select/verify/install/clear) · beforeScenario (clearApp → launch → start screen) · afterScenario (failure artifacts, @offline/@clock restore)
├── wdio.android.conf.js   UiAutomator2 capabilities (appPackage com.kal9941.forca.dev, noReset — the framework resets)
├── env.json / env.local.json
└── tests/
    ├── features/     <n>.<area>.feature (none yet)
    ├── steps/        <n>.<area>.steps.js (none yet)
    ├── pages/        BasePage.js (byTag, waitForVisible/Gone, tap, type, attribute, labelOf, swipe)
    ├── services/     SupabaseService.js (ensureReachable, select on anon-readable config tables)
    ├── support/      loadEnv, sessionLabel, errorHandler, failureArtifacts, appLifecycle, apk, device
    └── reports/      <SESSION_LABEL>/ + allure-results/ + error-categories.json (git-ignored)
```

---

## 4. Environment Variables and Configuration
- `env.json` (versioned, placeholders and paths: `app.appPackage = com.kal9941.forca.dev`, `app.apkDir = docs/apk`, `device.udid = emulator-5554` placeholder for the AVD of `P0-02`, `appium.port = 4723`) · `env.local.json` (git-ignored: `supabase.url`/`anonKey` of `dev`, test account credentials later). `SESSION_LABEL` namespaces reports. Run-time variables: `DEVICE_UDID`/`DEVICE_NAME` (another device without editing env), `APK=T-NNN` (newest APK covering that request), `APK_ALREADY_INSTALLED=1` (suite debugging only — result never recorded in a `T-NNN`).

---

## 5. Architecture
- Layers: feature (Gherkin, English) → steps (assertions) → Page Objects (selector + action by `resource-id`) → `services/` (read-only db checks) → support (`errorHandler`, app lifecycle reset, first-run dialogs, `loadEnv`). Selectors from the app's inventory (`app-jogo-forca/.agents/PROJECT_CONTEXT.md` §10); fixed data from the db's §9.

---

<!-- end-hot -->

# On-demand sections (cold) — open through the Map; §6.0 is the only hot block below this point

## 6. Scenario inventory
### 6.0 Index `[HOT]`
| Feature file | Scenarios | Area | App screens · `T-NNN` |
|---|---|---|---|
| `1.home.feature` · 1.1 | 1 | Home | Home (§10.1) · `HomePage.js` |
| `2.game.feature` · 2.1–2.6 | 6 | Game | Game + hint dialog (§10.5), Result (§10.6) · `GamePage.js`, `ResultPage.js` |
| `3.levels.feature` · 3.1 | 1 | Points and levels | Points (§10.2) · `PointsPage.js` |
| `7.offline.feature` · 7.1 | 1 | Offline | Offline (§10.3) · `OfflinePage.js` |

### 6.1 `1.home.feature` — Home
| # | L: | Scenario | Tags | What it validates |
|---|---|---|---|---|
| 1.1 | 7 | A new guest sees the home screen at the first level with no points | `@wip` | title, subtitle, guest text, level/points/missing from `level_config`, no retry, play/points enabled |

### 6.2 `2.game.feature` — Game
| # | L: | Scenario | Tags | What it validates |
|---|---|---|---|---|
| 2.1 | 9 | A new game shows the category, every error left, the hidden word and no hints | `@wip` | title, level, category ∈ `categories`, `max_errors` left (text + hangman desc), no revealed letter, empty hints, 26 keys enabled |
| 2.2 | 20 | Each guessed letter disables its key and either reveals letters or costs one error | `@wip` | A, E, O: key disabled; hit XOR miss (errors −1 or hidden count down) |
| 2.3 | 28 | Running out of errors loses the game and reveals the word with no points | `@wip` | rare-first guesses to loss: "Não foi dessa vez", total 0, no win rows, misses = `max_errors`, word has every hit and no miss, category kept, Home still 0 pts |
| 2.4 | 39 | Confirming a hint shows the first hint without spending an error | `@wip` | dialog title with `hint_cost`, buttons; hint 0 shown, "Dica 1 de `max_hints`", errors untouched |
| 2.5 | 49 | Cancelling the hint dialog shows no hint | `@wip` | dialog closed, empty hints |
| 2.6 | 58 | Leaving a game and playing again resumes the same game | `@wip` | back → play: same category, errors and hidden count; guessed key still disabled (D-18) |

### 6.3 `3.levels.feature` — Points and levels
| # | L: | Scenario | Tags | What it validates |
|---|---|---|---|---|
| 3.1 | 7 | A new guest sees every level with the first one current and how to earn points | `@wip` | card + "0 palavras acertadas"; per level badge, "Nível N · M pts", mix (+ "dicas mais vagas" when `max_hints` drops), Atual/Bloqueado; "Como ganhar pontos" from `game_rules`/`difficulty_points`; back → Home |

### 6.4 `7.offline.feature` — Offline
| # | L: | Scenario | Tags | What it validates |
|---|---|---|---|---|
| 7.1 | 7 | Opening the app without a connection shows the offline screen and retry recovers it | `@wip` `@offline` | network off + relaunch → "Sem conexão", retry label, footer; network back + retry → Home |

## 7. Error categories
| Category | Meaning | First step |
|---|---|---|
| `db_unavailable` | `dev` database unreachable, anon sign-ins off, or `env.local.json` without `supabase` | `npm run db:check`; stop and warn |
| `apk_missing` | no APK / no `MANIFEST.md` line / SHA-256 mismatch for the requested `T-NNN` | status `blocked: no APK for T-NNN` |
| `app_install_or_launch_failure` | session not created, install failed, activity not found | `adb devices`, the APK's `versionName`, Appium log |
| `app_not_responding` | ANR, crash, UiAutomator2 instrumentation died | `adb logcat -s Forca`; emulator load (`AGENTS.md` §10) |
| `element_not_interactable` | found but obscured/disabled/stale | dump: dialog or keyboard on top? |
| `selector_missing` | tag not in the dump | confirm screen, then inventory; `A-NNN` + `Q-NNN` |
| `wait_timeout` | element never displayed in time | dump size (< 1.5 KB = wrong screen), then network/db |
| `rpc_error` | `JF0NN`/`PGRST` code from the db | db `PROJECT_CONTEXT.md` §8; data → `S-NNN`, app → `Q-NNN` |
| `discovered_*` | auto-registered in `tests/reports/error-categories.json` | promote to a rule in `errorHandler.js` once it repeats |

## 8. Coverage matrix
| App feature (app `ROADMAP.md`) | Scenario | Status |
|---|---|---|
| R1 home (guest progress card, entry points) | 1.1 | covered (`@wip`) |
| R1 game screen (category, errors, masked word, keyboard, hit/miss) | 2.1, 2.2 | covered (`@wip`) |
| R1 loss → Result (word revealed, 0 points) | 2.3 | covered (`@wip`) |
| R1 hints (confirm / cancel) | 2.4, 2.5 | covered (`@wip`) |
| R1 resume after leaving (D-18) | 2.6 | covered (`@wip`) |
| R1 win → Result score breakdown, Level up screen | — | blocked: known word needed (`S-001`) |
| R1 accented reveal (C → Ç), hint limit L4–L5, resume after app kill | — | pending (accent and L4 need `S-001`) |
| R1 points and levels | 3.1 | covered (`@wip`) |
| R1 guest session | 1.1 (fresh guest each scenario) | covered (`@wip`) |
| R1 no-connection screen + retry | 7.1 | covered (`@wip`) |
| R2 login, nickname, word of the day, rankings, account deletion | — | not delivered by the app yet |
| R3 offline practice | — | not delivered by the app yet |
