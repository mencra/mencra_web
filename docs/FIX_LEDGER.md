# Fix ledger (updated 2026-12-28)

All work is local and uncommitted. No A-test (A1-A14) has been run and nothing was checked on screen, so **no ticket is DONE**.
"Coded" = written, type-check and unit tests pass, not verified in the running app.

| ID | Status | Coded | Left |
|---|---|---|---|
| P1 | BLOCKED-EXTERNAL (code part complete) | Notice + Request access on all 5 Google connect places, table (migration 055), assistant answer, privacy text, docs/google-verification-kit.md. Notice checked on screen signed out; signed-in pages not yet | Owner: run 055, add test users, submit verification (docs/google-verification-kit.md), then A8 |
| P2 | Code part complete, not verified | Fit model + industry/city queries (LEAD_FIT_MODEL=1), unreadable never auto-approved, mailto/schema/contact-us emails, stop after 30 with no match, funnel counts on Leads page, fit chips, contact chips only with a value | Owner: run migration 054, fill business profile (needs P29 setup UI), LEAD_FIT_MODEL=1, one real lead run, label 20 to 30 leads (A1) |
| P3 | Code part complete, not verified | No sending until name + products + countries (server + 3-step setup popup), required variables, message rules, preview popup Send/Edit/Skip, /api/messages/preview, real "messaged / human replies" counts | Deploy agent server, then A2 and A3 with a test number |
| P4 | Code part complete, not verified | Detection, never answered/counted (stage, bell, digest, activity), is_auto (migration 056), Auto chip, Dismiss, Mark as human, "Human replies" label; follow-ups are already 2+ days apart | Run migration 056, deploy, A3. Leads marked replied by an old greeting stay as they are |
| P5 | Code part complete, not verified | Publish gate, duplicate keyword block, confirm popup, failed publish keeps draft with reason + Retry (/retry-publish), webhook retry on 502-504, autosave. Kept the existing status + meta fields instead of new columns | A6 on a test site |
| P6 | Code part complete, not verified | Structured SEO fields, canonical once the site pattern is certain (2+ published), one byline, clean slug | Customer website must use these fields; A6 |
| P7 | Code part complete, not verified | Logo requests refused and the file is asked for, logo + brand colour in Site Brain, both used on generated title cards. Image sets are only approved through the owner's Approve | Run migration 054, A9 |
| P8 | Code part complete, not verified | How-to never starts work, confirm before jobs, read tools (plan, usage, lead quality, content, WhatsApp), one refund policy, failed-lookup rule, Stop Task exists | A4 and A5 with the real model |
| P9 | Code complete, not verified on screen | "Coming soon" on home, services, Connect cards, schedule, about and the two agent cards | A12 |
| P10 | Code part complete + external | Pages measured one at a time, waits for memory per page instead of giving up for the whole run, "Measured X of N" with the reason and a Retry button | Owner: worker with at least 1 GB free and a PageSpeed API key on Railway; then A7 (8 of 10) |
| P11 | Code part complete, not verified | Extraction rules (no buttons/slogans, price and fit in the name), filter, per-field confidence already shown, owner facts asked in the setup popup | Run "Update from my website" after deploy; delete the old "website = mencra.com" memory on the Memory page |
| P12 | Code part complete, not verified | Intent and fit per keyword, empty columns hidden, chat lists them inline. Unwanted keywords can be removed and stay removed (needs migration 054) | A volume data source (paid), one real research run |
| P13 | Verified locally | Rules in chat knowledge; removed the wrong "Autopilot page (sidebar)" line that made the chat invent a page; no more "send it again" | 20-prompt set passed with the real model (npm run golden:claims). Note: the first chat model answers 404, a fallback replies |
| P14 | Code part complete, not verified | Current year given to the writer; same topic in other words or another year is refused, naming the old article | A11 |
| P15 | Code part complete, not verified | Zone name on times, one zone per account (saving one applies it to all), confirm on Approve | Save one schedule after deploy; the publish address is not shown before publishing because the site decides it |
| P16 | Code part complete, not verified | "Checking..." and no "0 / 10" on Connect, auto-reply unknown until loaded, thread API takes lead_id | A10 recording |
| P17 | Partial | Dashboard load on a local production build: 92 requests down to 57, of which data calls 15 (task details load together). Slower idle polling | 57 is still over the 30 in the doc if JS and CSS files count; public page speed and home size only measurable after deploy |
| P18 | Verified locally | No React hydration error on home, dashboard, leads, articles in a local production build. Also fixed: Approve button was white on white | Check the console on the deployed site |
| P19 | Code part complete, checked on certify.cx read-only | Canonical and default-description checks, forms not "thin", audit and crawl follow blog index links. On 29 Dec every certify.cx blog post had a correct canonical, so nothing was left to report | A7 audit run after deploy |
| P20 | Already in place (read in code, not re-run) | One stored start-to-finish seconds value, shown on the audit screen | Compare on one real audit |
| P21 | Verified locally | DB text hidden in 29 routes; bad ids answer 400 "That id is not valid." (checked on localhost) | Repeat on the live app after deploy |
| P22 | Code part complete, not verified | Off-topic rule; clipboard writes are on buttons only | Ask the live chat an off-topic question |
| P23 | Verified locally (switch off by default) | Manifest; 44px icon buttons on touch screens; CSP_NONCE=1 gives every script a nonce and no unsafe-inline (production build on localhost: pages hydrate, Tag Manager loads). Pages are then rendered per request | Owner: set CSP_NONCE=1 at build on Vercel; check Razorpay window and Google sign-in; touch check on a phone |
| P24 | Partial | Descriptions trimmed, image alt text, signup canonical and H1 checked locally, About has the method, Contact has common problems | Team names and customer results are still needed from the owner |
| P25 | Code part complete, not verified | Dismiss button; one "Today N of M first messages (plan X a month)" line from one endpoint on WhatsApp settings, Activity and Account; wrong "20 on Max" text fixed (10 Pro, 25 Max) | See all three screens with WhatsApp linked |
| P26 | BLOCKED-EXTERNAL | Flag NEXT_PUBLIC_GOOGLE_SIGNIN=0 hides button | Owner: try sign-up with a fresh Google account |
| P27 | Code part complete, not verified | Internal error text never reaches the daily summary | A13 (three real summaries) |
| P28 | BLOCKED-EXTERNAL | Trial wording fixed | Owner: legal name, address; then support form |
| P29 | Code part complete, not verified | Migration 054 (NOT applied) + rollback, /api/profile, business profile form on Site Brain, owner entries reach article and reply prompts, lead votes, word check in CI | Apply migration 054, fill the form, run one article and one reply |

Developer guide section 5 screens (W1-W12): only the W5 preview and part of W3 are built.

Before any push: customers without "Your name" stop getting first messages; every chat order asks Yes; new publish blockers can stop existing drafts; run migration 054; webhook payload changed; run `npm run build`.

Check on 29 Dec 2026: web and agent type checks, all unit tests, the business-words check and `npm run build` pass locally. Nothing is pushed. No A-test is run.

## Re-check against the guide, 29 Dec 2026: not complete

Not built: Section 5 redesign (W1 home, new navigation, W11 tab bar, W12 quota popup, language switch); lead votes are saved but scoring does not read them, no calibration (6.1); partner list (P2); sent-message record and per-lead Edit in the preview (P3); publishing/publish_failed statuses and "Fix for me" (P5); Idempotency-Key and dry-run test (P6); publish address in the Approve popup (P15); 30-request target (P17); tracking events (7.5). No A-test run.
Migrations 054-056 are applied. Deploy of da2077d and its GitHub check passed.

## Re-test fixes, 30 Dec 2026 (MenCra-Remaining-Fixes.md)

Local only: not pushed, not deployed, not checked on the live site. "Code done" means typed and unit tested.

| Item | State | What changed | Still needed to call it verified |
|---|---|---|---|
| R1 | Code done | Fit model on by default; ideal customer filled from Site Brain; country and spam filter; name de-dupe; unread sites retried; look-ahead reading; early stop; server labels old leads 5 per sweep; thumbs down feeds scoring; labelled sellers never messaged | Deploy, one Auto and one Manual run, owner labels the results (A1) |
| R2 | Code done | Old automatic replies marked, reply counts and "Needs you" cleared; Dismiss and Mark as human in the lead drawer | Deploy, check the two greetings (A3) |
| R3 | Code done + BLOCKED-EXTERNAL | Canonical from the sitemap folder, field aliases, same slug as the review page, Idempotency-Key, login names not sent as author, connect test lists unused fields | The owner re-runs the setup prompt on certify.cx (its receiver ignores the fields), then A6 |
| R4 | Code done | Logo orders answered with "upload your file", nothing started; real page list for the assistant; drawn logo sets marked rejected | A9 in chat |
| R5 | Code done | Slogans and unpriced items dropped; website fact follows the connected site; owner asked to confirm the profile | Re-run Site Brain after deploy |
| R6 | Code done + BLOCKED-EXTERNAL | Contact form (run migration 057); trial text no longer promises email | Owner gives legal company name and address (`lib/brand.ts`) |
| P5 | Code done | One keyword rule; short keyword; asked length used; reason stays on screen with "Fix for me"; "yes ... do not publish" confirms | A6 from a chat-made article |
| P8, P15, P16, P17, P18, P19, P20 | Code done | Off-topic refusal, chat dates, publish address, one time zone name, counter waits, shared plan calls, date hydration, canonical stored, running time | Browser check after deploy |
| P9 | Code done | Web Stories and social drafts shown as coming soon | A12 |
| P10 | Code done + BLOCKED-EXTERNAL | Unconfigured Google panels hidden | Set the PageSpeed key; run time not reduced |
| P23 | Code done | Script nonce on by default (CSP_NONCE=0 switches it off) | Check after deploy |
| D4, D7 | Code done | Lead examples from the profile; New chat no longer makes a lead unless ticked | Browser check |
| P1, P26 | BLOCKED-EXTERNAL | See docs/GOOGLE_VERIFICATION_CHECKLIST.md | Owner submits |

### Section C and D

| Item | State | Note |
|---|---|---|
| P12 | Code done | Related searches from autocomplete when a chat topic had no research |
| P14 | Already in code | Approve blocks a second article on the same keyword; not re-tested live |
| P22 | Code done | Off-topic refusal rule; clipboard error message was already there, copy not tested in a browser |
| P26 | BLOCKED-EXTERNAL | Google checklist |
| P27 | Already in code | Daily summary hides internal error text |
| D1, D2, D3, D6, D8 | Code done | See P5, R3, R4 |
| D5 | Partly | Dedupe, spam and country filters, look-ahead reading; speed not measured |

Also added: website looked up for listings that name none; "Fix for me" shortens an old long keyword.

Evidence (local, 30 Dec): 1,321 tests passed, 0 failed (lead and agent groups re-run after the last change); both type checks clean; production build passed; 9 public pages served with 0 scripts lacking the nonce and no unsafe-inline in script-src. No dashboard browser check (Chrome extension not connected). Commit: none yet.

Not built: a faster audit run (P10); the 20-lead calibration screen (guide 6.1).

Where the file differed from the code: a Brand assets area already exists in Site Brain; the audit already had canonical checks, only the page record lacked the value.

P3 and P25 (30 Dec): no new change. The sender-name refusal, first-message preview, single daily-limit line and Dismiss button are already in the code; none of them was re-tested on a screen.
P23 risk: Razorpay checkout and Google sign-in were not tried with the script nonce on. If either breaks after deploy, set CSP_NONCE=0.
