# How AgentX is built

The parts that must hold for the rest to be trustworthy, and how to prove each one still holds.

## Layers

| Layer | Lives in | What it guarantees |
| --- | --- | --- |
| Entry | `server.js`, `api/index.js` | One Express app, also exported as a Vercel function. No framework magic. |
| Data | `db.js` | Postgres pool (max 3, 15s statement timeout) plus a JSON fallback for local runs. |
| Schema | `migrations/`, `lib/migrate.js` | Numbered `.sql` files applied once and recorded in `agx_migrations` with a checksum. Each file runs in its own transaction; a failure stops the run and leaves the database untouched; an edited file is reported as drift, never re-run. `db.js` still creates the tables as a safety net for a brand-new database, but the migrations table is the record of what changed and when. |
| Scheduling | `lib/schedule.js`, `/api/cron/*` | Two runs a day on Hobby (06:00 and 19:30 UTC) plus a third post that rides the evening run. A slot can be switched off through data, never by editing code. |
| Content | `lib/daily.js`, `lib/tech-daily.js`, `data/daily_ayat.json` | Verified text at send time. Nothing user-facing is composed by a model at publish time, so a provider outage cannot invent a quotation. |
| Channels | `lib/social.js`, `lib/instagram.js`, `/webhook/whatsapp`, `/webhook/telegram` | Publishing and replies. Every outbound send has one path, so a fix lands everywhere. |
| Safety | `setPendingAction`, `isFounderOrKey`, `cronOk` | Anything that publishes or changes settings is staged and waits for a `yes`. Admin routes require a founder session or the admin key. |
| Observability | `alertOwner`, `noteCron`, `cronHits`, `/api/status` | A silent failure is the enemy: every cron stamps itself, and failures are pushed to the owner instead of a log nobody opens. |

## Proving it works

```
npm run check     # every shipped .js file parses
npm test          # all test-*.js, aggregated, non-zero exit on any failure
npm run verify    # both
```

CI runs the same two commands on every push to `main`. The workflow lives at
`ci/github-actions-ci.yml` and needs copying to `.github/workflows/ci.yml` to activate: the
push token is an OAuth app token without the `workflow` scope, so GitHub rejects that path
until the file is added from the web editor or the token gains the scope.

Live checks, all requiring the admin key:

```
npm run migrate           # apply pending migrations (needs DATABASE_URL)
npm run migrate:status    # report pending and drifted files, non-zero exit if any

GET /api/admin/migrations    # schema state: applied, pending, drift, timings
GET /api/status              # which channels and keys are wired
GET /api/admin/daily-schedule # where each slot posts, and whether the third post is off
GET /api/admin/daily-last     # what actually went out today, with links
GET /api/admin/tech-post      # preview the next business-Page post
```

## Rules that keep it honest

1. A publish happens once. Claims (`daily_last_*`, `tech_last`) are checked before sending, so a retried cron cannot double-post.
2. State that rotates (verse cursor, topic cursor) is separate per pipeline, so one pipeline cannot starve another.
3. Reads are GET. A POST to a Graph edge means "create", which is how the first duplicate guard failed.
4. Errors reach the owner. A swallowed failure is a bug, not a tidy log.
5. Tests are plain Node, no framework, no network: they stub `fetch` and assert behaviour, so they run in seconds and in CI.
6. Schema changes are migrations, never edits to a live table by hand. Adding a column means a new numbered file, so the change is reviewable and reversible by reading it.
7. A migration failure is loud but not fatal: the app keeps serving on the older schema and `/api/admin/migrations` says exactly which file stopped and why.

## Deploying

Push to `main`. Vercel builds from GitHub; `api/index.js` is the function entry. Environment variables are listed in `DEPLOYMENT.md`. A deploy is only done when `/api/status` and the three admin reads above answer as expected.
