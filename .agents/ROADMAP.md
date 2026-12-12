# ROADMAP.md — Status, Backlog, Findings and the T Queue · appium-jogo-forca

> **Updated:** 2026-12-12 · **How to read:** hot up to `<!-- end-hot -->` — §1 status, §2 backlog table, §3 operator decisions, §4 open findings. Cold: §6 `T-NNN` queue (from the app), §8 item bodies. History: `LOGS.md`.

## 1. Status
- **Phase:** setup — framework built (`P0-01`, 2026-12-12; db check green), not yet run on a device: needs the dedicated AVD (`P0-02`) and the first APK in `docs/apk/` (app `scripts/publish-apk.sh`, not created yet). The app's R1 selector inventory exists (app `PROJECT_CONTEXT.md` §10).
- **9 scenarios** (1.1 · 2.1–2.6 · 3.1 · 7.1) — same source as `PROJECT_CONTEXT.md` §1. Active `@wip`/`@skip`: none (all 9 signed off by the operator, 2026-12-12).
- **Device for now (operator, 2026-12-12):** the operator's phone over **USB** (`DEVICE_UDID=<usb-serial>`, app dev already installed, `APK_ALREADY_INSTALLED=1`) until the AVD (`P0-02`) and the first `docs/apk/` APK exist — so no result is recordable in a `T-NNN` yet.
- **Queues:** `T-NNN` received (§6) none · `Q-NNN` sent (app §7): `Q-001` refused 2026-12-12 — the dev email test login is app `P-06`, planned with R2-01 (Google login) · `S-NNN` sent (db §6): `S-001` done 2026-12-12 (QA account + `BALÃO`/`PORTA-RETRATO`/`PÃO DE MEL` + `qa_reset_player`), not usable yet — QA credentials missing from `env.local.json` (operator) and the app has no email sign-in until R2-01 / `P-06` · findings `A-NNN` (§4) none.
- **Repository:** branch `master`, first commit 2026-12-12 (framework + 9 scenarios + README); remote `origin` = github.com/Kal9941/appium-jogo-forca (public).

---

## 2. Backlog
> ID prefix = priority (`P0` stability/infra · `P1` coverage · `P2` improvements). Body in §8. A delivered item becomes ≤ 3 lines in `LOGS.md` §2.

| ID | Item | Summary | Detail |
|---|---|---|---|
| P0-01 | Framework bootstrap | Built 2026-12-12; pending the first live run on the AVD with a real APK | §8 |
| P0-02 | Dedicated AVD | Emulator with BRT timezone and DNS; port 4723 | §8 |
| P0-03 | Test data request | `S-001` done by the db; known-word scenarios blocked until app R2-01 / `P-06` (email test login) and the QA credentials | §8 |
| P1-01 | R1 coverage | 9 scenarios signed off (home, game, points, offline); win/score/level up wait for app R2-01 | §8 |
| P1-02 | R2 coverage | Login, nickname, word of the day, rankings, account deletion | §8 |
| P1-03 | R3 coverage | No-connection screen, offline practice | §8 |
| P2-01 | Inventory generator | `npm run inventory` → `PROJECT_CONTEXT.md` §6 and README coverage | §8 |

---

## 3. Operator decisions
- 2026-12-12: after `Q-001` was refused, wait for the app's R2-01 (`P-06` email test login) for the known-word scenarios (win, score, level up, accents); no workaround, no non-deterministic win scenario.
- 2026-12-12: test only what the app already delivered (R1); run on the operator's phone over USB until the AVD exists.
- 2026-12-11: stack WebdriverIO + Cucumber (JS); English docs/commits without AI attribution; `master` + push on commit; queues `T` (received), `Q` (to the app), `S` (to the db); no mocks.

---

## 4. Open findings (app/db bugs seen by the suite) `[R-FINDING]`
> Format: `- **A-NNN** · date · scenario (T-NNN) · kind · description · evidence · request (Q/S-NNN) · status`.
- (none yet)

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
- (none yet)

## 8. Backlog item details

#### P0-01 Framework bootstrap
- WebdriverIO + `@wdio/cucumber-framework`, Appium 2 + UiAutomator2; `BasePage.byTag`; `errorHandler` with categories (`PROJECT_CONTEXT.md` §7); app reset per scenario; reports per `SESSION_LABEL`; `env.json` + `env.local.json`; docs lint script.
- 2026-12-12: built (WDIO 10, Appium 3.9 + UiAutomator2 8.7, ported from `appium-prime-visita-3`); `npm run db:check` green; 9 scenarios green 2x on the operator's phone (USB, installed app). **Done when:** a scenario runs green 2x on the AVD with a `docs/apk/` APK (then → `LOGS.md` §2). Not yet: HTML report and `npm run inventory` (`P2-01`).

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
