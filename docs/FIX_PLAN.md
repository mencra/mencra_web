# Fix plan (source: docs/MenCra-Developer-Package.html)

## Order
0. Safety switches: P3, P4, P7, P8 (switch only)
1. P29, then P2, P3+P4 (one change), P7, P8, P13
2. P1 (start Google verification now), P5+P6 (one change), P10, P11, P12, P14, P19, P20, P21
3. P9, P15-P18, P22-P28, UI redesign (section 5)
4. A1-A14 and regression checklist

## Needs the owner's decision (the guide conflicts with earlier instructions)
- D1: P5 says the quality gate must block. Earlier rule: a 50+ score is never rejected, articles are never "failed".
- D2: P8 wants a confirm card before every create/send/publish chat command. Earlier rule: do not ask the user anything.

## Outside the repo
P1 (Google verification), P10 (server memory, PageSpeed key), P28 (legal name and address), A1 (owner labels leads).

## Run locally
Web: `npm run dev`. Types: `npx tsc --noEmit -p .` (root and agent-server). Tests: `npx tsx --test <files>`.
Local .env points at the real database: never send or publish from it.
