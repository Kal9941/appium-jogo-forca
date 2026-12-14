# ROADMAP.md — Status, Backlog, Findings and the T Queue · appium-jogo-forca

> **Updated:** 2026-12-13 · **How to read:** hot up to `<!-- end-hot -->` — §1 status, §2 backlog table, §3 operator decisions, §4 open findings. Cold: §6 `T-NNN` queue (from the app), §8 item bodies. History: `LOGS.md`.

## 1. Status
- **Phase:** setup — framework built (`P0-01`, 2026-12-12; db check green), not yet run on a device: needs the dedicated AVD (`P0-02`) and the first APK in `docs/apk/` (app `scripts/publish-apk.sh`, not created yet). The app's R1 selector inventory exists (app `PROJECT_CONTEXT.md` §10).
- **23 scenarios** (1.1 · 2.1–2.7 · 3.1 · 4.1–4.9 · 7.1–7.2 · 8.1–8.3) — same source as `PROJECT_CONTEXT.md` §1. Active `@wip`/`@skip`: none (all 23 signed off; 4.1–4.9 and 8.1–8.3 on 2026-12-14).
- **Device for now (operator, 2026-12-12):** the operator's phone over **USB** (`DEVICE_UDID=<usb-serial>`, app dev already installed, `APK_ALREADY_INSTALLED=1`) until the AVD (`P0-02`) and the first `docs/apk/` APK exist — so no result is recordable in a `T-NNN` yet.
- **Queues:** `T-NNN` received (§6) `T-001` passed · `T-002` passed (process ack) 2026-12-13 · `T-003` passed · `T-004` blocked (items 3–4; 1, 2, 5 passed) · `T-005` passed · `T-006` passed (R1 regression not run, operator) · `Q-NNN` sent (app §7): `Q-002` done 2026-12-14 (inventory: the settings row carries the dark state) · `Q-001` refused 2026-12-12 — the dev email test login is app `P-06`, planned with R2-01 (Google login) · `S-NNN` sent (db §6): `S-002` done 2026-12-13 (`dev` anonymous sign-ins 300/hour) · `S-001` done 2026-12-12 (QA account + `BALÃO`/`PORTA-RETRATO`/`PÃO DE MEL` + `qa_reset_player`), not usable yet — QA credentials missing from `env.local.json` (operator) and the app has no email sign-in until R2-01 / `P-06` · findings `A-NNN` (§4) `A-002` closed (`Q-002` done) · `A-001` closed (`S-002` done: `dev` anonymous sign-ins 300/hour).
- **Repository:** branch `master`, first commit 2026-12-12 (framework + 9 scenarios + README); remote `origin` = github.com/Kal9941/appium-jogo-forca (public).

---

## 2. Backlog
> ID prefix = priority (`P0` stability/infra · `P1` coverage · `P2` improvements). Body in §8. A delivered item becomes ≤ 3 lines in `LOGS.md` §2.

| ID | Item | Summary | Detail |
|---|---|---|---|
| P0-01 | Framework bootstrap | Built 2026-12-12; pending the first live run on the AVD with a real APK | §8 |
| P0-02 | Dedicated AVD | Emulator with BRT timezone and DNS; port 4723 | §8 |
| P0-03 | Test data request | `S-001` usable since 2026-12-13 (QA login `T-003`, credentials in `env.local.json`); `S-002` raised anon sign-ins | §8 |
| P1-01 | R1 coverage | 11 scenarios signed off (2.7/7.2 from `T-001`); win/score/level up/accent now reachable via QA login — not written (needs a request) | §8 |
| P1-02 | R2 coverage | dev QA login, account/sign-out, Google cancel 4.1–4.9 and Settings 8.1–8.3 signed off; Google link/D-34 blocked; login, nickname, word of the day, rankings, account deletion | §8 |
| P1-03 | R3 coverage | No-connection screen, offline practice | §8 |
| P2-01 | Inventory generator | `npm run inventory` → `PROJECT_CONTEXT.md` §6 and README coverage | §8 |
| P2-02 | Appium showcase gaps (portfolio) | CI on an emulator, published Allure, W3C Actions, failure video + logcat, background/rotation, text input, parallel/cloud | §8 |

---

## 3. Operator decisions
- 2026-12-13: `[R-SCOPE]` — test only what the app (`T-NNN`) or the operator requests; regression (whole suite) only with the operator's express approval.
- 2026-12-12: after `Q-001` was refused, wait for the app's R2-01 (`P-06` email test login) for the known-word scenarios (win, score, level up, accents); no workaround, no non-deterministic win scenario.
- 2026-12-12: test only what the app already delivered (R1); run on the operator's phone over USB until the AVD exists.
- 2026-12-11: stack WebdriverIO + Cucumber (JS); English docs/commits without AI attribution; `master` + push on commit; queues `T` (received), `Q` (to the app), `S` (to the db); no mocks.

---

## 4. Open findings (app/db bugs seen by the suite) `[R-FINDING]`
> Format: `- **A-NNN** · date · scenario (T-NNN) · kind · description · evidence · request (Q/S-NNN) · status`.
- **A-001** · 2026-12-13 · 2.6, 2.7, 3.1, 7.2 (`T-003` R1 recheck) · db/env config · `dev` anonymous sign-in rate limit hit: Home shows `home_button_retry` instead of the card · logcat `auth signInAnonymously -> contract over_request_rate_limit` (21:08–21:09) · `S-002` done 2026-12-13 (300/hour) · closed 2026-12-13: the 4 scenarios re-ran green
- **A-002** · 2026-12-14 · 8.1, 8.2 (`T-005`) · app/inventory · `settings_switch_dark` always exposes `checked="false"`; the checked state is on `settings_row_dark` (`checkable="true"`, `checked` follows the theme), unlike inventory §10.9 · page-source `tests/reports/t005/8_2_*.page-source.xml` · `Q-002` done 2026-12-14 (inventory §10.9 updated: the row carries the state, the switch is visual only; no code change) · closed 2026-12-14: 8.1/8.2 already read the row, green 2x

---

<!-- end-hot -->

# On-demand sections (cold) — original numbering preserved

## 6. Queue of test requests from the app (`T-NNN`) — open entry for the app's session
> **Purpose:** the only place where the `app-jogo-forca` session asks this suite for a **test** — "I changed X, validate it". The app checks only what the build proves and opens a `T-NNN` here for anything that needs live validation, with the APK in `docs/apk/` (`AGENTS.md` `[R-APK]`).
> **Who writes here:** the app's session opens the item; this session triages and writes status/result. Never delete an item.
> **Format (one block per item):**
> - **ID:** `T-NNN` sequential, never reused.
> - **Date / origin:** `YYYY-MM-DD`, the `Q-NNN`/commit of the app that motivated it.
> - **What changed:** one line (screen, RPC, new/renamed tag — inventory in `app-jogo-forca/.agents/PROJECT_CONTEXT.md` §10).
> - **Validate:** expected behavior — existing scenario to run (`<group>.<index>`) or new scenario to create.
> - **Status (this session):** `open` → `in triage` → `running` → `passed on YYYY-MM-DD (scenario N.M, APK …)` | `failed: A-NNN` | `blocked: reason`.

### Requests
- **ID:** `T-001`
- **Date / origin:** 2026-12-13 · app R1-07 (plan 3), commit `cfe7925`
- **What changed:** R1 complete for a guest: Home, Points, Offline, Game, Hint dialog, Result, Level up. Tags in `app-jogo-forca/.agents/PROJECT_CONTEXT.md` §10, now guarded by the app's `SelectorInventoryTest` (no tag renamed). APK: `docs/apk/` (see `MANIFEST.md`).
- **Validate (guest, random words — no `P-06`):** (1) fresh install → Home shows `home_text_level` "Nível 1", `home_text_points`, `home_text_guest`;
  - (2) Points → `points_row_level_1`..`_5`, `points_text_state_1` "Atual";
  - (3) Jogar → `game_text_category` non-empty, `game_text_errors_left` "5 erros restantes", `game_text_word` content description lists the hidden letters;
  - (4) a key turns disabled with state "certa"/"errada", a miss decrements errors left and the `game_image_hangman` description;
  - (5) `game_button_hint` → `hint_dialog` → "Usar dica" shows `game_text_hint_0`, "Agora não" changes nothing;
  - (6) kill the app mid-game → relaunch → Jogar resumes the same masked word and used keys;
  - (7) play to the end by tapping letters → Result (`result_text_title` "Acertou!" or "Não foi dessa vez", `result_text_word`, `result_button_next` / `result_button_home`);
  - (8) airplane mode → Jogar → Offline (`offline_button_retry`), back online → retry reopens Game. **Out of scope:** win breakdown values, level up, accented reveal (need the dev QA login `P-06`, app R2-01).
- **Status:** passed on 2026-12-13 (APK `T-001_20261213-1922.apk`, versionName 0.1.0, SHA-256 checked; operator's phone over USB). Items → scenarios: (1) 1.1 · (2) 3.1 · (3) 2.1 · (4) 2.2 · (5) 2.4, 2.5 · (6) **2.7 new** · (7) 2.3 · (8) **7.2 new**. New scenarios green 2x isolated; the 11 scenarios green 1x together on this APK. Item 4: the "certa"/"errada" state description is not exposed in the UiAutomator2 tree (`AGENTS.md` §4.1), so the key is checked by `enabled="false"` and hit/miss by errors left + the word's content description. Suite side: `apk.js` now also reads the block format `publish-apk.sh` writes in `MANIFEST.md`.
- **ID:** `T-002`
- **Date / origin:** 2026-12-13 · operator's rule `[R-APKUPDATE]` (app `AGENTS.md` §0/§10), no app code change
- **What changed:** process. From now on, **every app update that adds a feature or permission requested by this suite (`Q-NNN`) or by the operator ships an APK** in `docs/apk/` (`scripts/publish-apk.sh`, trail in `MANIFEST.md`) with its own `T-NNN`. This suite **installs that APK** (`adb install -r -d`, SHA-256 checked against `MANIFEST.md`) before validating the request — never a Gradle build or an older APK.
- **Validate:** acknowledge the rule in this suite's docs (APK selection per `T-NNN`, install step); no scenario to run. Latest APK today: `T-001_20261213-1922.apk`.
- **Status:** passed on 2026-12-13 (docs only, no scenario: acknowledged in `AGENTS.md` §9 `[R-APK]`; selection `APK=T-NNN`, SHA-256 against `MANIFEST.md`, `adb install -r -d` once in `onPrepare` — already in place and exercised by `T-001`).
- **ID:** `T-003`
- **Date / origin:** 2026-12-13 · app R2 plan 1 Task 1 (D-36, `[R-APKUPDATE]`), commit `cea9eea`; unblocks the app's `Q-001` scenarios
- **What changed:** `dev` QA login through launch extras (strings): `qa_email` + `qa_password` → sign out, then email/password sign-in with the allow-listed QA account; `qa_guest=true` → sign out, then a fresh anonymous guest (wins over the login extras). Works on a cold start and on a relaunch of the running app (`MainActivity` is `singleTop`; the task restarts). Failed QA login → notice `notice_error` "Não deu pra entrar na conta de teste: tente de novo." and the app continues as a new guest. Ignored in `prod`. Details: `app-jogo-forca/.agents/PROJECT_CONTEXT.md` §4. No tag renamed. APK: `docs/apk/` (see `MANIFEST.md`).
- **Validate:** (1) `rpc qa_reset_player(99)` as the QA account, then launch with `qa_email`/`qa_password` → Home `home_text_level` "Nível 1" and `home_text_points` 99 pts (the footer `home_text_guest` keeps the guest line until the Google UI, plan 1 Task 3); (2) Jogar → the first word is `BALÃO` (S-001 order; win breakdown, level up at 100 and accented reveal now reachable — the `Q-001` scenarios); (3) relaunch with `qa_guest=true` → fresh guest, `home_text_points` 0 pts, R1 guest scenarios (T-001) still green; (4) launch with a wrong `qa_password` → the error notice above, then guest Home. Note: `adbd` writes the `am start` command line (extras included) to the device log — use a test-only password.
- **Status:** passed on 2026-12-13 (APK `T-003_20261213-2048.apk`, SHA-256 checked; operator's phone, USB). Items 1–4 → 4.1–4.4 (new, `@wip`), green 2x isolated. Item 3 R1 recheck (regression approved by the operator): all 11 green — 7 in one run, then 2.6, 2.7, 3.1, 7.2 re-run after `A-001` (`dev` anonymous sign-in rate limit, `S-002` done: 300/hour); 3.1 needed one extra run (`select profiles -> offline`, phone network).
- **ID:** `T-004`
- **Date / origin:** 2026-12-13 · app R2 plan 1 Task 3 (D-05/D-19/D-34, `[R-APKUPDATE]`), commit `24fa810`
- **What changed:** Google sign-in and account UI.
  - Guest Home: `home_button_google` "Entrar com Google" (after the first load; `home_button_google_loading` while busy) → Credential Manager "Sign in with Google" sheet (system UI, `com.google.android.gms`).
  - Signed-in Home: `home_text_account` "Jogando com sua conta Google" replaces `home_text_guest`, no Google button.
  - D-34 dialog `account_dialog` (`account_text_title`, `account_text_body` "…descarta o progresso deste convidado (N pts)…", `account_button_confirm` "Entrar e descartar", `account_button_cancel` "Cancelar", stacked).
  - Points when signed in (QA or Google): `points_card_account`, `points_image_account`, `points_text_account_name` "Sua conta", `points_text_account_state` "Conta Google conectada", `points_button_logout` "Sair da conta" → `logout_dialog` (`logout_button_confirm` "Sair", `logout_button_cancel` "Ficar").
  - Tags in `app-jogo-forca/.agents/PROJECT_CONTEXT.md` §10.1, §10.2, §10.8.
  - No tag renamed.
  - APK: `docs/apk/` (see `MANIFEST.md`).
- **Validate:** (1) QA login (`T-003` extras) → Home `home_text_account`, no `home_button_google`; Points shows the account card and `points_button_logout`.
  - (2) `points_button_logout` → `logout_dialog`; "Ficar" keeps the account; "Sair" → Home as a fresh guest (`home_text_guest`, `home_button_google`, 0 pts) + notice "Você saiu da conta.".
  - (3) Google link: guest with points (play one word) → `home_button_google` → pick the device's Google account in the system sheet (the account must be a test user of the app's OAuth consent screen) → notice "Conta conectada.", same points, `home_text_account`.
  - (4) D-34: sign out → as the new guest play one word → `home_button_google` with the same Google account → `account_dialog` with the guest's points in the body; `account_button_cancel` keeps the guest; repeat → `account_button_confirm` → the Google account's points return.
  - (5) If allowed by the device: no network → "Sair" → offline notice, still signed in. If the sheet does not open or errors, report the Logcat line `Forca: google credential -> <Exception> (<type>)` (Android OAuth client/SHA-1 or test-user setup).
- **Status:** blocked: items 3–4 (Google link, D-34) — need a Google test user on the device and a deterministic way to give a guest points (a guest earns points only by winning a random word; operator decision 2026-12-12: no non-deterministic win); operator chose to keep them manual for now; 2026-12-14: the operator will align the Google login setup with the app and then request the test. Items 1, 2, 5 passed on 2026-12-13 (APK `T-004_20261213-2108.apk`, SHA-256 checked; 4.5–4.8 new, `@wip`, green 2x isolated).
- **ID:** `T-005`
- **Date / origin:** 2026-12-14 · operator request (R2 artboards 22–24, `[R-APKUPDATE]`), app commit `1b48c60`; APK `T-005_20261214-0020.apk` (SHA-256 `b562d4f5…`, `docs/apk/MANIFEST.md`); at the operator's request (exception, 2026-12-14) the app session also installed it on the operator's phone for a quick look
- **What changed:** new Settings screen behind a gear on Home (`home_button_settings`, top right) → `SettingsRoute` (tags `settings_*`, `app-jogo-forca/.agents/PROJECT_CONTEXT.md` §10.9). "Modo escuro" switch `settings_switch_dark` (row `settings_row_dark`; off by default, saved on the device; the app no longer follows the system theme). Account section: guest → `settings_text_guest` + `settings_button_google`; signed in → `settings_button_account` (name/email/"Conta Google conectada"; tap opens the Google sheet to pick another account) + `settings_button_logout` → `logout_dialog`. **Removed/moved:** `home_text_account`, `points_card_account`, `points_image_account`, `points_text_account_name`, `points_text_account_state`, `points_button_logout` (the account and sign-out now appear only in Settings). Signed-in Home has no footer; `home_text_guest` stays for guests.
- **Validate:** (1) guest Home → `home_button_settings` → `settings_text_title` "Configurações", `settings_switch_dark` unchecked, `settings_text_guest`, `settings_button_google`, no `settings_button_logout`; back → Home. (2) tap `settings_row_dark` → switch checked and the app turns dark at once; kill and relaunch → still dark; turn it off again. (3) QA login (`T-003` extras) → Home has no `home_text_account` and no `home_button_google`; Points has no account card nor `points_button_logout`; Settings shows `settings_button_account` + `settings_text_account_state` + `settings_button_logout`. (4) `settings_button_logout` → `logout_dialog`; "Ficar" stays on Settings signed in; "Sair" → Home as a fresh guest (`home_text_guest`, 0 pts) + notice "Você saiu da conta.". (5) update scenarios 4.5–4.8 (`T-004`) to the new location of the account and logout tags. (6) R1 regression on the guest flows (Home/Points tags otherwise unchanged).
- **Status:** passed on 2026-12-14: items 1–5 passed — 8.1, 8.2 new and 4.5–4.8 rewritten for Settings, all `@wip`, green 2x isolated on APKs `T-005_20261214-0020.apk` / `T-006_20261214-0023.apk` (cumulative, contains `1b48c60`); dark theme seen in evidence screenshots. `A-002` → `Q-002` (switch `checked` is on the row). Item 6 (R1 guest regression) not run: operator's decision (`[R-SCOPE]`), 2026-12-14.
- **ID:** `T-006`
- **Date / origin:** 2026-12-14 · operator request (`[R-APKUPDATE]`), app commit `89a636a`; APK `T-006_20261214-0023.apk` (SHA-256 `3b79894a…`, `docs/apk/MANIFEST.md`)
- **What changed:** diagnostics only, no UI or tag change. When the Google sheet closes without a credential the app logs one Logcat line, tag `Forca`: `google credential -> <kind> (<type>): <message>`. A cancel is logged at info (it is also how a misconfigured OAuth client arrives, e.g. `UNREGISTERED_ON_API_CONSOLE`); other failures are logged at warn. One line, at most 200 characters, never a token. The UI behavior is unchanged: a cancel stays silent.
- **Validate:** (1) guest Home → `home_button_google` → dismiss the Google sheet (back) → no notice, Home unchanged, and `adb logcat -d -s Forca` shows `google credential -> GetCredentialCancellationException (…TYPE_USER_CANCELED…)`. (2) Same from Settings `settings_button_google`. (3) Regression: `T-005` items 1–2 and the R1 guest flows.
- **Status:** passed on 2026-12-14 (APK `T-006_20261214-0023.apk`): items 1–2 passed — 4.9 (Home) and 8.3 (Settings) new, `@wip`, green 2x isolated: sheet in front (`com.google.android.gms`) → BACK → no notice in a 4 s window, guest unchanged, logcat via Appium `getLogs('logcat')` has `google credential -> GetCredentialCancellationException (…TYPE_USER_CANCELED): [16] Cancelled by user.` Item 3: `T-005` items 1–2 (8.1, 8.2) already green 2x on this APK; R1 guest regression not run: operator's decision, 2026-12-14.

## 8. Backlog item details

#### P0-01 Framework bootstrap
- WebdriverIO + `@wdio/cucumber-framework`, Appium 2 + UiAutomator2; `BasePage.byTag`; `errorHandler` with categories (`PROJECT_CONTEXT.md` §7); app reset per scenario; reports per `SESSION_LABEL`; `env.json` + `env.local.json`; docs lint script.
- 2026-12-12: built (WDIO 10, Appium 3.9 + UiAutomator2 8.7, ported from `appium-prime-visita-3`); `npm run db:check` green; 9 scenarios green 2x on the operator's phone (USB, installed app). **Done when:** a scenario runs green 2x on the AVD with a `docs/apk/` APK (then → `LOGS.md` §2). Not yet: HTML report and `npm run inventory` (`P2-01`). 2026-12-13/14: APK contract exercised on the phone (`T-001`…`T-006` APKs, SHA-256 checked, install in `onPrepare`); still pending on the AVD.

#### P0-02 Dedicated AVD
- `-timezone America/Sao_Paulo -dns-server 8.8.8.8,1.1.1.1`; the app's session never installs here.

#### P0-03 Test data request
- Open `S-NNN` in `bd-jogo-forca/.agents/ROADMAP.md` §6 once the db has the `words` table: fixed words per difficulty/category (with accents, hyphen, space), test accounts (guest and Google-linked strategy, app `P-06`).

#### P1-01 R1 coverage
- Game: correct/wrong letter, accented reveal (C → Ç), 5 errors → loss, hints cost, category visible, resume after app kill; points and level thresholds.

#### P1-02 R2 coverage
- Login and guest linking, nickname rules, daily word once per day and turn at 00:00 BRT (`@clock`), daily/overall ranking, account deletion.

#### P1-03 R3 coverage
- No-connection screen with retry; offline practice without score.

#### P2-01 Inventory generator
- Generates §6 and README coverage from the `.feature` files.

#### P2-02 Appium showcase gaps (portfolio)
- Operator, 2026-12-14: the suite also shows recruiters Appium skills; resume later, in this order. Infra first (no new scenario), then real app behavior only (`[R-SCOPE]`: each scenario still needs an operator or `T-NNN` request).
1. CI: GitHub Actions job on an Android emulator (depends on `P0-02`), badge in the README.
2. Allure report published (GitHub Pages), linked in the README.
3. W3C Actions (`performActions`): long press, drag, multi-touch where the app has them.
4. Failure evidence: `startRecordingScreen` video + `logcat -s Forca` attached to the report.
5. `mobile: backgroundApp` (game resumes) and orientation change (state kept).
6. Text input in a Compose field (`setValue`), arriving with the R2 nickname.
7. Parallel / cloud devices (BrowserStack or Sauce Labs) — differentiator, has cost.
- Out on purpose: iOS (Android-only app), WebView/hybrid contexts (the app has none).
