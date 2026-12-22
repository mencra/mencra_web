# Egress audit — 2026-09-05

Supabase free plan, one active user, a 36 MB database, 30 MB of files, 1 MAU. Egress: **7.67 GB
against a 5 GB monthly allowance, used in four days** (~1.8 GB/day, 1–4 Sep). The organisation
was restricted, which takes the whole app down.

Nobody was reading anything. The app was idling.

## What was actually doing it

### 1. `jobs_log.detail` held the agent's entire return value — FIXED (`c77f6c9`)

`agent-server/src/workers.ts:178` → `logJobFinish(logId, result)`.

| Agent | what went into `detail` | size |
|---|---|---|
| writer | `body` — the whole article — plus `blueprint`, `qualityGate`, `meta` | 10–20 KB |
| audit | `issues` + `run.pages`: a row per page with LCP/CLS/TBT, up to 200 | 50–200 KB+ |

All of it duplicated: the article is `content_items.body`, the report is `site_audits`. And
`describeJob()` (`lib/dashboard-data.ts:277`), the only thing that turns a detail into a
sentence, reads none of those keys.

Then it was read back, constantly. `/api/dashboard/live` pulls **61 of these rows on every
poll** — `getAgentRoomStates` 40, `getRecentJobs` 20, `getRunningCrawl` 1 — and
`components/LiveAgents.tsx` polls it **every 4s idle, every 1.2s while a job runs**, from
`AppShell` (so on every dashboard page). One open tab is 21,600 polls a day.

Fix: `trimJobDetail()` in `agent-server/src/jobsLog.ts` drops the heavy keys before writing,
caps `cause` at 2,000 chars, and falls back to known-read keys above 8 KB. Migration 024 strips
rows already on file. `getAgentRoomStates` and `getRunningCrawl` now select `detail->progress`
instead of `detail`.

### 2. `/api/schedule/history` — 150 rows × `detail` — FIXED (`c77f6c9`)

`route.ts:154`, `agent in ('keyword','writer')` — the two fattest receipts in the table — and
the only thing read out of them is the failure sentence. Called by `ScheduleSection` every 20s
while a run is active (120s idle) and by every Reports day page. Now selects
`detail->>message`.

### 3. `getEvents()` / `replay()` had no LIMIT — FIXED (`c77f6c9`)

`lib/live.ts:879` fetched a task's entire recording, `payload` included, and the workspace
fallback poll (`live.ts:1083`) re-ran it **every 4s per unfinished task** whenever Realtime was
not connected. Capped at the newest 400, reversed back into fold order.

### 4. Analyst pulls 300 pages × 2048-dim embeddings — NOT FIXED, on purpose

`agent-server/src/agents/analyst.ts:63`. PostgREST returns a `vector` as JSON text, ~40 KB per
row, so a run reads ~13 MB. It is the largest single read in the system — and it is also
correct: the embeddings are what the topic clustering runs on, and it runs a few times a week.
Roughly 1% of the monthly allowance.

The only real fix is moving the k-means into a Postgres function so the vectors never cross the
wire. That is a real change with real risk, and it was not worth making to save 50 MB a month.
Revisit if the crawl limit or the tenant count grows.

### 5. `/api/content` sent up to 100 full article outlines — FIXED (`c77f6c9`)

`blueprint` is the article's outline; the list needs exactly one field of it
(`parent_article_id`, for grouping images and stories under their article). Now
`blueprint->>parent_article_id`, rebuilt into the same response shape so no caller changed.

### 6. pg-boss polled 13 queues every 2 seconds, forever — FIXED (`377d9d5`)

~560,000 queries a day of "anything for me?", whether or not anyone used the product. Queues
now use Postgres NOTIFY (`notify: true` + `useListenNotify`) so a worker wakes the instant a job
is created, and polling drops to a 30s backstop. Nothing starts later than before.

**Not live until agent-server is redeployed to Railway.**

#### Follow-up — 2026-10-01: 30s was still too much, and logs are a quota too

A month later the free tier was in trouble again, differently: 4.39/5 GB egress (87–99% of it
Shared Pooler — i.e. pg-boss) and **Log Ingestion 1.68/1 GB, over the limit**. Fourteen workers
polling every 30s is still ~40,000 queries/day ≈ ~170 MB/day of pooler egress, and Supabase
logs every one of them on its side (~100 MB/day) — the 1 GB log quota dies in ten days even
when egress survives the month. The proof it was idle polling and not usage: 20–27 Sep, with
the Railway service down, every usage chart flatlined to zero.

Two changes, both in `377d9d5`'s spirit:

1. **The queue left Supabase.** `DATABASE_URL` now points at a dedicated Railway Postgres on
   the same private network as the agent-server (`db.ts`). Queue chatter costs nothing there
   and generates no Supabase logs. Supabase keeps only app data (via `supabase.ts` /
   PostgREST, which was 1–12% of egress). pg-boss recreates its schema in the new DB on boot;
   the old `pgboss` schema in Supabase is inert and can be dropped.
2. **The NOTIFY backstop poll stretched 30s → 300s** (`queues.ts` WORKER_POLLING). NOTIFY is
   the real wakeup; the poll only matters when the LISTEN connection has died, and a worst-case
   5-minute wait is already visible in the UI as "Queued".

Expected steady state on Supabase afterwards: the scheduler's once-a-minute PostgREST sweep and
real usage — single-digit MB/day.

### 7. `getCostSummary` read 5,000 whole receipts — FIXED (`c77f6c9`)

`lib/dashboard-data.ts:527`, `limit(5000)`, to add up one number each. Now `detail->cost`.
(It has no caller today — `/api/dashboard/costs` is unrouted — so it was a landmine, not a
leak.)

### 8. Background tabs polled all night — FIXED (`377d9d5`)

`lib/poll.ts`: a tick while `document.hidden` does nothing, and the callback fires immediately
when the tab comes back. Applied to the agent stage (3s), command centre (7s), schedule
(20/30s) and shell (60s).

## Checked and clean

- **Realtime** (`lib/live.ts:1034`) — broadcast only, no `postgres_changes`, small messages.
- **Storage** (`agent-server/src/lib/media/store.ts:77`) — `cacheControl: 31536000`, public
  bucket, CDN-cached; images are uploaded once and never re-read by us. The only future risk is
  that published articles embed Supabase URLs, so the live site's visitors spend our egress.
- **Scheduler** (`agent-server/src/scheduler.ts:42`) — five sub-ticks a minute, all small
  queries, no wide columns.

## The multiplier everyone forgets

Local `npm run dev`, Vercel and Railway all hit the same project. Two open tabs plus local dev
is three times everything above. Do not leave the dev server running overnight.

## How to confirm, rather than trust this document

```sql
select agent,
       count(*) as rows,
       pg_size_pretty(sum(pg_column_size(detail))) as total_detail,
       pg_size_pretty(avg(pg_column_size(detail))::bigint) as avg_detail
from jobs_log group by agent order by sum(pg_column_size(detail)) desc;
```

After the fixes, no agent's `avg_detail` should exceed a couple of KB.

---

# Egress audit 2 — 2026-12-22

Billing cycle 5 Dec – 5 Jan: **5.05 GB used of 5 GB**, 100% of it PostgREST (Auth 166 KB/day, Realtime 28 KB/day, Storage 0). Roughly **300–340 MB every day from 5 to 20 Dec, flat**
(nights and weekends included), then about 100 MB on 21 Dec and about 40 MB on 22 Dec. A flat line that does not follow working hours is a timer, not a person.

The database itself is tiny (7 tenants, 48 tables, ~20 MB), so this is **re-reading the same rows over and over**, not growth.

## How this was measured

Not guessed from the code: the exact queries each poller runs were replayed read-only against the project, for the busiest account (`heysamiul09`: 349 leads, 103 queued
first messages, 722 job rows), and the response bytes were added up. Row sizes: `site_profiles.profile` 159 KB, `site_audits` 71–127 KB, `task_events` 1.9 KB a row
(400 rows = 744 KB), `jobs_log.detail` 1.8 KB a row, `leads` 0.6–4.7 KB a row, `tasks` row ~430 B.

## What was costing egress

| # | Source | Per call | How often | One open tab / one process, per day | Status |
|---|---|---|---|---|---|
| 1 | `lib/live.ts` fallback poll: `listTasks(30)` when Realtime is not connected | 12.9 KB (owner account) | every 3 s, **also in a hidden tab** | **~370 MB** | fixed: waits while hidden, every 15 s when nothing is running |
| 2 | `/api/setup` (Setup checklist on the dashboard home) | 14.6 KB | every 10 s, **and kept going after every step was done** (the box shows nothing then) | **~123 MB** | fixed: 1.4 KB a call, stops when done, 60 s when idle |
| 3 | Scheduler `tickOutbound` → `backfillTenant`: re-downloads up to 200 approved leads | 35 KB | every 2 min, 24/7 (Railway) | **~25 MB** | fixed: after an empty look, waits 8 min |
| 4 | WhatsApp page `/whatsapp/activity` (queue + leads + drafts) | ~65 KB (busy account) | 10 s on the Activity view, 45 s otherwise | up to ~550 MB / ~125 MB | eased to 30 s / 2 min |
| 5 | Chat message context (`site_profiles.profile` + latest audit) | ~225 KB | per message, cached 2 min | a few MB | left as is |
| 6 | `/api/leads/board` full load (the ETag saves the browser's download, **not** Supabase's: the rows are read before the ETag is computed) | ~276 KB | per page visit | a few MB | left as is |
| 7 | Rest of the scheduler (schedules, audits, follow-ups, digests, reminders) | 1–5 KB | 1–15 min | ~20–30 MB | fine |

The flat 300 MB/day matches #1 (one tab in polling mode, never sleeping because the loop ignored `document.hidden`) plus #2 and #3. Realtime traffic of only 28 KB/day is
consistent with the websocket not being joined, i.e. the polling fallback being the thing that was running. Which tab/device it was cannot be told from here.

## Not fixed, on purpose

- `getRecentJobs` in `lib/dashboard-data.ts` still reads whole `detail` (20 rows ≈ 40 KB), but its only caller `/api/dashboard/live` is not used by any page now.
- `site_pages.embedding` is 20 KB a row (analyst run, a few times a week).
- `getEvents` still reads up to 400 events (744 KB) per open task whenever the fallback runs for a task that is running; the hidden-tab guard is what matters there.
- Realtime never retries from "polling" by itself beyond what supabase-js does; if the websocket keeps failing in some network, the 15 s idle poll is the floor.

## What to do to stop the bleeding today

1. Close every dashboard tab and any `npm run dev` that is open (the multiplier in the first audit still applies).
2. Check mail/banner from Supabase: at 100% of the free allowance the project can be restricted until 5 Jan; Pro ($25) lifts it at once.
3. After this deploys, the expected steady state is well under 50 MB/day (one visible dashboard tab ≈ 6 MB/day from the setup box, ≈ 5 MB/day from the task fallback).
