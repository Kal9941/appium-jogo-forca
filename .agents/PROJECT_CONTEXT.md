# PROJECT_CONTEXT.md — Master Architecture and Domain Context · appium-jogo-forca

> **Updated:** 2026-12-13 · Working rules: `AGENTS.md` · Status, backlog, findings and the `T-NNN` queue: `ROADMAP.md` · History: `LOGS.md`.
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
| `2.game.feature` | 7 | Game, hints, loss, resume (back, app kill) | win/score/level up wait for `S-001` |
| `3.levels.feature` | 1 | Points and levels | |
| `4.account.feature` | 9 | dev QA login / QA guest (D-36), account UI and sign-out (T-004) | `T-003`…`T-006`; needs `qa.*` in `env.local.json`; 4.8 `@offline` |
| `8.settings.feature` | 3 | Settings: dark mode, guest account section, Google sheet cancel (T-005, T-006) | |
| `7.offline.feature` | 2 | Offline screen (R1): launch, start a game | `@offline` |
| **Total** | **23** | signed off by the operator (9 on 2026-12-12; 2.7, 7.2 on 2026-12-13; 4.1–4.9, 8.1–8.3 on 2026-12-14) | run on the operator's phone (USB) |

---

## 2. Technology Stack
- WebdriverIO + Cucumber (JavaScript, Node ≥ 18), Appium 2 + UiAutomator2, Android emulator (dedicated AVD). Same framework family as `appium-prime-visita-3` and `mobile-appium-cucumber-suite`.

---

## 3. Directory Structure
```text
appium-jogo-forca/
├── .agents/          ACF memory + generic skills + lint
├── .claude/skills/monitor-pedidos/   local skill: T received, Q/S answers
├── docs/apk/         APKs deposited by the app's session (+ MANIFEST.md, one block per APK with its SHA-256, written by the app's publish-apk.sh); .apk not in git
├── tests/services/QaAccountService.js   QA sign-in + `qa_reset_player` (the only HTTP write)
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
| `2.game.feature` · 2.1–2.7 | 7 | Game | Game + hint dialog (§10.5), Result (§10.6) · `GamePage.js`, `ResultPage.js` |
| `3.levels.feature` · 3.1 | 1 | Points and levels | Points (§10.2) · `PointsPage.js` |
| `4.account.feature` · 4.1–4.9 | 9 | Account | Home (§10.1), Points (§10.2), Game (§10.5), notice (§10.4), logout dialog (§10.8) · `QaAccountService.js` · `T-003`, `T-004` |
| `8.settings.feature` · 8.1–8.3 | 3 | Settings | Settings (§10.9) · `SettingsPage.js` · `T-005`, `T-006` |
| `7.offline.feature` · 7.1–7.2 | 2 | Offline | Offline (§10.3), Game (§10.5) · `OfflinePage.js` · `T-001` |

### 6.1 `1.home.feature` — Home
| # | L: | Scenario | Tags | What it validates |
|---|---|---|---|---|
| 1.1 | 5 | A new guest sees the home screen at the first level with no points | — | title, subtitle, guest text, level/points/missing from `level_config`, no retry, play/points enabled |

### 6.2 `2.game.feature` — Game
| # | L: | Scenario | Tags | What it validates |
|---|---|---|---|---|
| 2.1 | 5 | A new game shows the category, every error left, the hidden word and no hints | — | title, level, category ∈ `categories`, `max_errors` left (text + hangman desc), no revealed letter, empty hints, 26 keys enabled |
| 2.2 | 15 | Each guessed letter disables its key and either reveals letters or costs one error | — | A, E, O: key disabled; hit XOR miss (errors −1 or hidden count down) |
| 2.3 | 22 | Running out of errors loses the game and reveals the word with no points | — | rare-first guesses to loss: "Não foi dessa vez", total 0, no win rows, misses = `max_errors`, word has every hit and no miss, category kept, Home still 0 pts |
| 2.4 | 32 | Confirming a hint shows the first hint without spending an error | — | dialog title with `hint_cost`, buttons; hint 0 shown, "Dica 1 de `max_hints`", errors untouched |
| 2.5 | 41 | Cancelling the hint dialog shows no hint | — | dialog closed, empty hints |
| 2.6 | 49 | Leaving a game and playing again resumes the same game | — | back → play: same category, errors and hidden count; guessed key still disabled (D-18) |
| 2.7 | 59 | Killing the app mid-game and playing again resumes the same game | — | `terminateApp` (storage kept) → relaunch → Home → play: same category, errors and hidden count; guessed key still disabled (D-18, `T-001` item 6) |

### 6.3 `3.levels.feature` — Points and levels
| # | L: | Scenario | Tags | What it validates |
|---|---|---|---|---|
| 3.1 | 5 | A new guest sees every level with the first one current and how to earn points | — | card + "0 palavras acertadas"; per level badge, "Nível N · M pts", mix (+ "dicas mais vagas" when `max_hints` drops), Atual/Bloqueado; "Como ganhar pontos" from `game_rules`/`difficulty_points`; back → Home |

### 6.4 `7.offline.feature` — Offline
| # | L: | Scenario | Tags | What it validates |
|---|---|---|---|---|
| 7.1 | 6 | Opening the app without a connection shows the offline screen and retry recovers it | `@offline` | network off + relaunch → "Sem conexão", retry label, footer; network back + retry → Home |
| 7.2 | 15 | Starting a game without a connection shows the offline screen and retry opens the game | `@offline` | Home → network off → play → "Sem conexão", retry label, footer; network back + retry → Game "Partida", no offline title (`T-001` item 8) |

### 6.3a `4.account.feature` — Account
| # | L: | Scenario | Tags | What it validates |
|---|---|---|---|---|
| 4.1 | 7 | Launching with the QA login shows the QA account's level and points | — | `qa_reset_player(99)` → extras `qa_email`/`qa_password` → Home 99 pts, level from `level_config` |
| 4.2 | 14 | The QA account's first game is the first fixed test word | — | after reset, QA Home 99 pts first (the QA command restarts the task): category "Teste QA", 5 hidden letters (`BALÃO`), B and L hit with no error |
| 4.3 | 25 | Relaunching with the QA guest extra starts a fresh guest | — | QA Home 99 pts → extra `qa_guest=true` → guest Home 0 pts, first level, guest text |
| 4.4 | 34 | A wrong QA password shows the error notice and continues as a guest | — | wrong password → `notice_error` "Não deu pra entrar na conta de teste: tente de novo." → guest Home 0 pts |
| 4.5 | 41 | A signed-in account sees its account only in the settings screen | — | QA Home: no guest footer, no `home_text_account`, no Google button; Points: no account card nor logout (scrolled to the end); Settings: `settings_button_account`, "Conta Google conectada", "Sair da conta" (`T-005`) |
| 4.6 | 54 | Staying in the sign-out dialog keeps the account | — | Settings → logout dialog title/body/buttons; "Ficar" → still on Settings, signed in |
| 4.7 | 66 | Signing out returns to a fresh guest | — | Settings → "Sair" → `notice_success` "Você saiu da conta.", guest Home 0 pts, "Entrar com Google" |
| 4.8 | 79 | Signing out without a connection keeps the account | `@offline` | Settings, network off → "Sair" → `notice_offline` "Sem conexão. Tente de novo.", still signed in |
| 4.9 | 92 | Dismissing the Google sheet from the home screen keeps the guest and logs the cancel | — | `home_button_google` → sheet in front (`com.google.android.gms`) → BACK → no notice (4 s window), guest Home 0 pts; logcat (`getLogs('logcat')`) `GetCredentialCancellationException … TYPE_USER_CANCELED`, ≤ 200 chars (`T-006`) |

### 6.3b `8.settings.feature` — Settings
| # | L: | Scenario | Tags | What it validates |
|---|---|---|---|---|
| 8.1 | 7 | A guest sees the settings screen with dark mode off and the Google sign-in | — | gear → "Configurações", "APARÊNCIA", dark row checkable and unchecked, guest text, "Entrar com Google", no account/logout; back → Home |
| 8.2 | 16 | Turning dark mode on applies at once and survives an app restart | — | row toggles on → kill + relaunch → still on → off; state read on `settings_row_dark` (`A-002`); screenshots saved as evidence |
| 8.3 | 28 | Dismissing the Google sheet from the settings screen keeps the guest and logs the cancel | — | `settings_button_google` → sheet → BACK → no notice, guest section kept; same logcat line (`T-006`) |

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
| `qa_credentials_missing` | `qa.email`/`qa.password` absent from `env.local.json` | operator fills them (test-only password: `adbd` logs the extras) |
| `rpc_error` | `JF0NN`/`PGRST` code from the db | db `PROJECT_CONTEXT.md` §8; data → `S-NNN`, app → `Q-NNN` |
| `discovered_*` | auto-registered in `tests/reports/error-categories.json` | promote to a rule in `errorHandler.js` once it repeats |

## 8. Coverage matrix
| App feature (app `ROADMAP.md`) | Scenario | Status |
|---|---|---|
| R1 home (guest progress card, entry points) | 1.1 | covered |
| R1 game screen (category, errors, masked word, keyboard, hit/miss) | 2.1, 2.2 | covered |
| R1 loss → Result (word revealed, 0 points) | 2.3 | covered |
| R1 hints (confirm / cancel) | 2.4, 2.5 | covered |
| R1 resume after leaving (D-18) | 2.6 | covered |
| R1 resume after app kill (D-18) | 2.7 | covered |
| R1 win → Result score breakdown, Level up screen | — | pending: reachable since `T-003` (QA login + `qa_reset_player`, fixed words `S-001`); no request yet |
| R1 accented reveal (C → Ç), hint limit L4–L5 | — | pending: reachable via the QA account like the win |
| R1 points and levels | 3.1 | covered |
| R1 guest session | 1.1 (fresh guest each scenario) | covered |
| R1 no-connection screen + retry (launch; starting a game) | 7.1, 7.2 | covered |
| dev QA login / QA guest / failed QA login (D-36) | 4.1–4.4 | covered |
| R2 account UI in Settings, sign-out (stay / sign out / offline) | 4.5–4.8 | covered |
| R2 Settings: dark mode, guest account section | 8.1, 8.2 | covered |
| R2 Google sheet cancel (silent, logged) | 4.9, 8.3 | covered |
| R2 Google link, D-34 discard dialog | — | blocked: Google test user on the device + deterministic guest points (`T-004` items 3–4) |
| R2 login, nickname, word of the day, rankings, account deletion | — | not delivered by the app yet |
| R3 offline practice | — | not delivered by the app yet |
