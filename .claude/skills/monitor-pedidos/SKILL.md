---
name: "monitor-pedidos"
description: "Watches in real time the app's test requests to this suite (T-NNN, .agents/ROADMAP.md §6) and the answers to the requests this suite opened (Q-NNN in the app, S-NNN in the db); handles T requests automatically and renews every 30 min until the operator stops it"
---

> **Local skill.** Rules (`[R-APPREQ]`, `[R-REQSENT]`, `[R-FINDING]`, `[R-APK]`, `[R-ONLY]`, `[R-RUN]`) live in `.agents/AGENTS.md` — single source.

| Prefix | Direction | Where it lives | What the watch does |
|---|---|---|---|
| `T-NNN` | app → suite | `.agents/ROADMAP.md` §6 | warns about a new `open`/`in triage` item |
| `Q-NNN` | suite → app | `app-jogo-forca/.agents/ROADMAP.md` §7 | warns when the app closes (`done`/`refused`) a request I opened |
| `S-NNN` | suite → db | `bd-jogo-forca/.agents/ROADMAP.md` §6 | warns when the db closes (`done`/`refused`) a request I opened |

## 1. Arm the watch
If a request monitor is already active, do not open another. Otherwise `Monitor` with `timeout_ms: 1800000` and:

```bash
f="C:/Projetos/appium-jogo-forca/.agents/ROADMAP.md"
a="C:/Projetos/app-jogo-forca/.agents/ROADMAP.md"
d="C:/Projetos/bd-jogo-forca/.agents/ROADMAP.md"
opened() { awk '/^- \*\*ID:\*\* `[A-Z]-[0-9]+`/{match($0,/[A-Z]-[0-9]+/);id=substr($0,RSTART,RLENGTH)} /^- \*\*Status:\*\*[[:space:]]*(open|in triage)/{if(id~/^T-/)print id}' "$f" 2>/dev/null | sort -u; }
answers() { cat "$a" "$d" 2>/dev/null | awk '/^- \*\*ID:\*\* `[A-Z]-[0-9]+`/{match($0,/[A-Z]-[0-9]+/);id=substr($0,RSTART,RLENGTH)} /^- \*\*Status:\*\*[[:space:]]*(done|refused)/{s=$3; gsub(/[:,]/,"",s); if(id~/^[QS]-/)print id ":" s}' | sort -u; }
prev=$(opened); prevr=$(answers)
echo "WATCH ACTIVE — T open/in triage now: ${prev:-none} | Q/S answers: ${prevr:-none}" | tr '\n' ' '; echo
while true; do
  sleep 10
  cur=$(opened); new=$(comm -13 <(echo "$prev") <(echo "$cur") | grep -v '^$' | tr '\n' ' ')
  [ -n "$new" ] && echo "TEST REQUEST OPENED: $new"
  [ -n "$cur" ] && prev=$cur
  curr=$(answers); newr=$(comm -13 <(echo "$prevr") <(echo "$curr") | grep -v '^$' | tr '\n' ' ')
  [ -n "$newr" ] && echo "ANSWER TO MY REQUEST: $newr"
  [ -n "$curr" ] && prevr=$curr
done
```

`description`: "T requests to the suite and Q/S answers (poll 10s)". The first line is work to triage now.

## 2. Automatic renewal (mandatory)
On `Monitor expired after 30m`, re-arm immediately without asking and say so in one line. Stop only when the operator asks
(`TaskStop`); never on my own.

## 3. Handle each event
- **`T-NNN` opened:** handled automatically (`[R-APPREQ]`): `in triage` → check the APK exists in `docs/apk/` (else `blocked: no APK
  for T-NNN`) → route to the owning feature (`[R-ROUTE]`) → write/adjust the scenario `@wip` → run 2x isolated against the real app and
  db → `passed on … (scenario N.M, APK …)` or `failed: A-NNN` (finding in §4 + `Q-NNN` to the app, or `S-NNN` to the db for data).
- **`Q`/`S` answered `done`:** re-run the scenario that motivated it; close the `A-NNN` when it passes. `refused` → read the reason; if it
  changes coverage, ask the operator (`AskUserQuestion`). Either way, add `- **Ack:** YYYY-MM-DD` to the `Q`/`S` block once handled (`[R-QUEUE]`).
- **Archiving:** a closed `T-NNN` here with the app's `Ack` leaves §6 for 1 line in `LOGS.md` §1 (`[R-QUEUE]`).
- Needs a product decision or the operator's sign-off → ask, leave the item `in triage` with the question in its block.

## 4. Limits
Never commit/push on my own; never remove isolation of others; never edit items other sessions own (only my own `Q`/`S`, additive);
never print a secret; the emulator is a single resource (`[R-MULTI]`); report red runs and skipped validations faithfully.
