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
| `4.account.feature` | 12 | dev QA login / QA guest (D-36), account UI and sign-out (T-004), nickname, nickname filter, Google sign-in | `T-003`…`T-008`, `T-015`; needs `qa.*` in `env.local.json`; 4.8 `@offline` |
| `5.daily.feature` | 8 | Word of the day: card available / in progress / done, daily game badge, lost and won daily Result, guest lock, streak (0, seeded 2 → day-3 bonus), one `daily_status` per Home return | `T-009`, `T-010`, `T-013`; QA word PORTA-RETRATO + `qa_seed_streak` (db `S-003`) |
| `6.ranking.feature` | 4 | Ranking: daily/weekly/overall with own row, quick tab switching, rotation, guest login dialog | `T-007`, `T-008`, `T-013` |
| `8.settings.feature` | 4 | Settings: dark mode, guest account section, Google sheet cancel, app version (T-005, T-006, T-008) | |
| `7.offline.feature` | 7 | Offline screen (R1): launch, start a game; offline practice (R3-01): free hints, double-tap guard, win, loss, connection back | `@offline`; 7.3–7.6 turn the phone radios off (USB) |
| **Total** | **44** | all signed off by the operator (9 on 2026-12-12; 2.7, 7.2 on 2026-12-13; 4.1–4.11, 5.1–5.5, 6.1–6.3, 8.1–8.4 on 2026-12-14; 5.6–5.8, 6.4, 7.3–7.6 and the `T-010`/`T-013` changes to 5.1, 5.3–5.5 on 2026-12-15; 7.7 on 2026-12-15; 4.12 on 2026-12-17) | run on the operator's phone (USB) |

---

## 2. Technology Stack
- WebdriverIO + Cucumber (JavaScript, Node ≥ 18), Appium 2 + UiAutomator2, Android emulator (dedicated AVD). Same framework family as `appium-prime-visita-3` and `mobile-appium-cucumber-suite`.

---

## 3. Directory Structure
```text
appium-jogo-forca/
├── .agents/          ACF memory + generic skills + lint
├── .agents/skills/request-monitor/  ACF queue watch (§6.4 of AGENTS.md)
├── docs/apk/         APKs deposited by the app's session (+ MANIFEST.md, one block per APK with its SHA-256, written by the app's publish-apk.sh); .apk not in git
├── tests/services/QaAccountService.js   QA sign-in + `qa_reset_player` (the only HTTP write)
├── scripts/check-db.mjs   `npm run db:check`: dev database reachable + anonymous sign-ins on
├── scripts/publish-report.mjs   `npm run report:publish`: one run's Allure report → `gh-pages` (text only, privacy gate)
├── wdio.shared.conf.js    hooks: onPrepare (db check → APK select/verify/install/clear) · beforeScenario (evidence start → clearApp → launch → start screen) · afterScenario (evidence stop: video + logcat kept on failure → failure artifacts, @offline/@clock restore)
├── wdio.android.conf.js   UiAutomator2 capabilities (appPackage com.kal9941.forca.dev, noReset — the framework resets)
├── env.json / env.local.json
└── tests/
    ├── features/     <n>.<area>.feature (none yet)
    ├── steps/        <n>.<area>.steps.js (none yet)
    ├── pages/        BasePage.js (byTag, waitForVisible/Gone, tap, type, attribute, labelOf, swipe)
    ├── services/     SupabaseService.js (ensureReachable, select on anon-readable config tables)
    ├── support/      loadEnv, sessionLabel, errorHandler, failureArtifacts, evidence (screen recording + `logcat -s Forca`, Allure attachments), appLifecycle, apk, device
    └── reports/      <SESSION_LABEL>/ + allure-results/ + error-categories.json (git-ignored)
```

---

## 4. Environment Variables and Configuration
- `env.json` (versioned, placeholders and paths: `app.appPackage = com.kal9941.forca.dev`, `app.apkDir = docs/apk`, `device.udid = emulator-5554` placeholder for the AVD of `P0-02`, `appium.port = 4723`) · `env.local.json` (git-ignored: `supabase.url`/`anonKey` of `dev`, test account credentials later). `SESSION_LABEL` namespaces reports. Run-time variables: `DEVICE_UDID`/`DEVICE_NAME` (another device without editing env), `APK=T-NNN` (newest APK covering that request) or `APK=<file name>` (one exact build), `ALLURE_RESULTS_DIR` (one run's own Allure results, for `npm run report:publish`), `REPORT_DEVICE` (device line of the published report), `APK_ALREADY_INSTALLED=1` (suite debugging only — result never recorded in a `T-NNN`).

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
| `4.account.feature` · 4.1–4.12 | 12 | Account | Home (§10.1), Points (§10.2), Game (§10.5), notice (§10.4), logout dialog (§10.8), Settings (§10.9), nickname dialog (§10.10), Google sheet (system UI) · `QaAccountService.js`, `NicknameDialog.js` · `T-003`, `T-004`, `T-007`, `T-008` |
| `5.daily.feature` · 5.1–5.8 | 8 | Word of the day | Home card (§10.1), Game badge (§10.5), daily Result (§10.6), Ranking (§10.11), login dialog (§10.12), Settings (§10.9) · `DailyCard.js`, `QaAccountService.dailyStatus`/`seedStreak`, app log `files/forca.log` · `T-009`, `T-010`, `T-013` |
| `6.ranking.feature` · 6.1–6.4 | 4 | Ranking | Home (§10.1), Ranking (§10.11), login dialog (§10.12) · `RankingPage.js`, `QaAccountService.js` · `T-007`, `T-008`, `T-013` |
| `8.settings.feature` · 8.1–8.4 | 4 | Settings | Settings (§10.9) · `SettingsPage.js` · `T-005`, `T-006`, `T-008` |
| `7.offline.feature` · 7.1–7.7 | 7 | Offline | Offline (§10.3), Game (§10.5), practice Result (§10.6) · `OfflinePage.js`, `practicePack.js` (pack read from the APK) · `T-001`, `T-011`, `T-012`, `T-014` |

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
| 2.7 | 57 | Killing the app mid-game and playing again resumes the same game | — | `terminateApp` (storage kept) → relaunch → Home → play: same category, errors and hidden count; guessed key still disabled (D-18, `T-001` item 6) |

### 6.3 `3.levels.feature` — Points and levels
| # | L: | Scenario | Tags | What it validates |
|---|---|---|---|---|
| 3.1 | 5 | A new guest sees every level with the first one current and how to earn points | — | card + "0 palavras acertadas"; per level badge, "Nível N · M pts", mix (+ "dicas mais vagas" when `max_hints` drops), Atual/Bloqueado; "Como ganhar pontos" from `game_rules`/`difficulty_points`; back → Home |

### 6.4 `7.offline.feature` — Offline
| # | L: | Scenario | Tags | What it validates |
|---|---|---|---|---|
| 7.1 | 6 | Opening the app without a connection shows the offline screen and retry recovers it | `@offline` | network off + relaunch → "Sem conexão", retry label, "Treinar sem internet", footer "No treino as palavras não valem pontos…" (`T-011`); network back + retry → Home |
| 7.2 | 14 | Starting a game without a connection shows the offline screen and retry opens the game | `@offline` | Home → network off → play → "Sem conexão", retry label, footer; network back + retry → Game "Partida", no offline title (`T-001` item 8) |
| 7.3 | 22 | Practicing without a connection shows the practice game and free hints without the dialog | `@offline` | radios off + relaunch → Offline → practice → badge "Treino · sem pontos", "Treino", no level, "Dica grátis"; every free hint at once, no `hint_dialog`, = the pack word's hints, then "Sem mais dicas", 5 errors left (`T-011`) |
| 7.4 | 32 | Winning a practice word offline shows the practice result and leaving returns to the offline screen | `@offline` | word found by category + length + free hints in the APK's pack → win → practice Result "Acertou!", "0 de 5", hints, note, no points/level, "Próxima palavra" + "Sair do treino"; double tap exit → Offline (`T-011`) |
| 7.5 | 44 | Losing a practice word offline shows the practice result and the system back returns to the offline screen | `@offline` | letters absent from the word → loss → "5 de 5", offline buttons; system back → Offline (`T-011`/`T-012`) |
| 7.6 | 56 | The connection returning mid practice keeps the word and the result offers playing for points | `@offline` | 1 miss → radios back (validated network in `dumpsys connectivity`) → game unchanged → win → "Conexão disponível" (`T-014`), "Jogar valendo pontos", "Continuar treinando", no exit → normal "Partida" with level → back → Home (`T-011`) |
| 7.7 | 72 | A fast double tap on the free hint gives one hint and a tap a second later gives the next | `@offline` | radios off → practice → two taps on "Dica grátis" at once → hint 1 only, hint 2 absent at every poll for guard + 1 s, no dialog, "Dica 1 de N" → tap after 1.1 s → "Dica 2 de N" (`T-014`) |

### 6.3a `4.account.feature` — Account
| # | L: | Scenario | Tags | What it validates |
|---|---|---|---|---|
| 4.1 | 5 | Launching with the QA login shows the QA account's level and points | — | `qa_reset_player(99)` → extras `qa_email`/`qa_password` → Home 99 pts, level from `level_config` |
| 4.2 | 10 | The QA account's first game is the first fixed test word | — | after reset, QA Home 99 pts first (the QA command restarts the task): category "Teste QA", 5 hidden letters (`BALÃO`), B and L hit with no error |
| 4.3 | 19 | Relaunching with the QA guest extra starts a fresh guest | — | QA Home 99 pts → extra `qa_guest=true` → guest Home 0 pts, first level, guest text |
| 4.4 | 26 | A wrong QA password shows the error notice and continues as a guest | — | wrong password → `notice_error` "Não deu pra entrar na conta de teste: tente de novo." → guest Home 0 pts |
| 4.5 | 31 | A signed-in account sees its account only in the settings screen | — | QA Home: no guest footer, no `home_text_account`, no Google button; Points: no account card nor logout (scrolled to the end); Settings: `settings_button_account`, "Conta Google conectada", "Sair da conta" (`T-005`) |
| 4.6 | 42 | Staying in the sign-out dialog keeps the account | — | Settings → logout dialog title/body/buttons; "Ficar" → still on Settings, signed in |
| 4.7 | 52 | Signing out returns to a fresh guest | — | Settings → "Sair" → `notice_success` "Você saiu da conta.", guest Home 0 pts, "Entrar com Google" |
| 4.8 | 64 | Signing out without a connection keeps the account | `@offline` | Settings, network off → "Sair" → `notice_offline` "Sem conexão. Tente de novo.", still signed in |
| 4.9 | 75 | Dismissing the Google sheet from the home screen keeps the guest and logs the cancel | — | `home_button_google` → sheet in front (`com.google.android.gms`) → BACK → no notice (4 s window), guest Home 0 pts; logcat (`getLogs('logcat')`) `GetCredentialCancellationException … TYPE_USER_CANCELED`, ≤ 200 chars (`T-006`) |
| 4.10 | 81 | Choosing a nickname rejects an invalid and a taken name and saves a free one | — | QA login → Settings nickname → `ab` → format error; `kal_9` → taken error; `qa_teste_<6>` → "Apelido salvo.", Settings and Home footer show it (`T-007`, `T-008`) |
| 4.11 | 98 | A guest with no points signs in with the device's Google account | — | guest 0 pts → `home_button_google` → first account of the sheet (`com.google.android.gms:id/account_name`) → "Conta conectada."; Home scrolled to the end has no Google button nor guest footer; Settings shows the account (`T-008` item 4, no D-34) |
| 4.12 | 107 | The nickname filter refuses disguised blocked words and accepts an ordinary name with dots | — | QA login → Settings nickname → `p0rr4`, `porrrra`, `p.o.r.r.a` → "Esse apelido não é permitido. Escolha outro.", dialog open; `qa.ana.paula.<3>` → "Apelido salvo.", Settings shows it (`T-015`, db `F-010`) |

### 6.3b `8.settings.feature` — Settings
| # | L: | Scenario | Tags | What it validates |
|---|---|---|---|---|
| 8.1 | 5 | A guest sees the settings screen with dark mode off and the Google sign-in | — | gear → "Configurações", "APARÊNCIA", dark row checkable and unchecked, guest text, "Entrar com Google", no account/logout; back → Home |
| 8.2 | 12 | Turning dark mode on applies at once and survives an app restart | — | row toggles on → kill + relaunch → still on → off; state read on `settings_row_dark` (`A-002`); screenshots saved as evidence |
| 8.3 | 22 | Dismissing the Google sheet from the settings screen keeps the guest and logs the cancel | — | `settings_button_google` → sheet → BACK → no notice, guest section kept; same logcat line (`T-006`) |
| 8.4 | 29 | The settings screen shows the installed app version in four parts | — | `settings_text_version` = "Salve o Boneco · versão <installed versionName>", `versionName` MAJOR.MINOR.PATCH.BUILD (`T-008` item 2) |

### 6.3d `5.daily.feature` — Word of the day
| # | L: | Scenario | Tags | What it validates |
|---|---|---|---|---|
| 5.1 | 7 | A signed-in account sees the word of the day available on the home screen | — | QA 99 pts → card "Palavra do dia · ×2", "Uma tentativa. Troca à meia-noite.", "Jogar agora", no position/retry; `daily_status` available; streak 0 → no `home_text_daily_streak`/`_next` (`T-013`) |
| 5.2 | 14 | Leaving the word of the day after a miss shows it in progress on the home screen | — | card → Game badge "Palavra do dia · ×2"; rare letters until one miss → back → "Continuar", "N erros restantes. Vale até a meia-noite."; `daily_status` in_progress with the same N |
| 5.3 | 24 | Losing the word of the day shows its result, the daily ranking and the card done | — | play to the loss → daily Result: badge, "Não foi dessa vez", "0", no ×2 row nor rank nor streak rows, "Você não pontuou hoje…", "Ver ranking" (no "Próxima palavra"); `daily_status` done/lost, streak 0 → Ranking Diário → back → card "Palavra do dia feita", "<PALAVRA> · não pontuou.", no streak (`T-013`) |
| 5.4 | 38 | Tapping the finished word of the day opens its result directly | — | lost daily → Home → card, polled every 50 ms: no `game_text_word`/`game_key_*` before the daily badge (`T-010`) → daily Result with the same word, no keyboard |
| 5.5 | 47 | A guest tapping the word of the day gets the login dialog and can dismiss it | — | guest card "Palavra do dia · pontos em dobro", "Entre com Google…", no button, no streak lines; card screenshot attached (dashed border, `T-010`) → `login_dialog` → "Agora não" → Home |
| 5.6 | 57 | Coming back to the home screen reads the word of the day once | — | QA → Settings → back → `files/forca.log` has exactly 1 `rpc daily_status` after the last `event screen Home` (`T-010`) |
| 5.7 | 66 | An account with a 2-day streak sees it and the next bonus on the word of the day card | — | reset 0 pts + nickname + `qa_seed_streak(2)` → card "Sequência de 2 dias", "Acerte hoje e ganhe +B no 3º dia." (B from `daily_status`), "Jogar agora" (`T-013`) |
| 5.8 | 72 | Winning the word of the day on the third day adds the streak bonus to the total | — | same setup → win PORTA-RETRATO → daily Result "Acertou!", "×2", "Sequência de 3 dias" · "+10", total = `daily_status.points` = (base + bonus) × 2 + 10, "Próximo bônus aos 7 dias: +B…" → Home: done card "PORTA-RETRATO · +N pts…", streak 3, no next line, "Nº" (`T-013`) |

### 6.3c `6.ranking.feature` — Ranking
| # | L: | Scenario | Tags | What it validates |
|---|---|---|---|---|
| 6.1 | 5 | A signed-in account sees the daily and the overall ranking with its own row | — | QA 99 pts + `qa_teste_<6>` → Ranking: title, daily tab selected, caption, rows XOR empty text (server `get_ranking`), own row "Você ainda não pontuou hoje"; overall: own position, "<name> (você)", "99 pts" (`T-007`) |
| 6.2 | 14 | Switching the ranking tabs quickly ends on the last tab tapped with its content | — | quick daily/overall taps ending on overall → overall own row loaded, no endless loading (`T-007`) |
| 6.3 | 22 | A guest opening the ranking gets the login dialog and can dismiss it | — | guest → "Ver ranking" → `login_dialog`; cancel → closed, no Ranking, guest footer (scrolled into view, `T-009` Home scrolls) (`T-007`) |
| 6.4 | 29 | The weekly ranking sits between the daily and the overall tabs and survives a rotation | — | QA reset → Ranking: Diário < Semanal < Geral; Semanal: caption, rows XOR "Ninguém pontuou nesta semana ainda." (`get_ranking('weekly')`), own row "Você ainda não pontuou nesta semana."; landscape and back keeps Semanal (`T-013`) |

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
| R2 Google link with guest points, D-34 discard dialog | — | manual (operator decision, `T-008` item 4): deterministic guest points not available |
| R2 nickname (rules, taken, saved, Home footer) | 4.10 | covered |
| R5 nickname filter (digit spellings, repeated letters, dotted; ordinary name saves) | 4.12 | covered |
| R2 Google sign-in of a guest with 0 pts | 4.11 | covered |
| R2 rankings (daily/overall, own row, tab switching, guest login dialog) | 6.1–6.3 | covered |
| R4 weekly ranking (tab order, caption, own row without points, rotation) | 6.4 | covered; `RankingRoute(tab="weekly")` entry: no screen passes it |
| R2 app version in Settings | 8.4 | covered |
| R2 word of the day: card states, daily game, lost Result, guest lock | 5.1–5.5 | covered |
| R2-05 daily polish: done card opens the Result without the board, one `daily_status` per Home return, locked card border | 5.4–5.6 | covered (border by eye on the attached screenshot) |
| R4 streak: absent at 0, seeded 2 → card next bonus, day-3 win +10 inside the total | 5.1, 5.3, 5.5, 5.7, 5.8 | covered via db `S-003`; milestones 7/15/30/60 by the db's pgTAP |
| R2 word of the day won (×2, position), nickname prompt, day turn 00:00 BRT | 5.8 | won ×2 + position covered (QA daily word PORTA-RETRATO, `S-003`); nickname prompt pending (needs a QA account without a nickname); day turn not automatable (`T-009` item 6) |
| R2 account deletion | — | not delivered by the app yet |
| R3 offline practice: practice game, free hints + double-tap guard, win/loss Result, exit/back, connection back → play for points | 7.3–7.7 | covered; new deck cycle not automated (150 words) |
