# Google verification: what you do (developer guide P1)

Only you can do this: it needs your Google Cloud account.

## Today (unblocks named people)
1. Run migration `055_google_access_requests.sql` in Supabase.
2. Google Cloud Console -> your project -> Google Auth Platform -> Audience -> Test users: add each Google email from the `google_access_requests` table (and your own).
   While the publishing status is "Testing", Google limits test users to 100 and their login expires after 7 days.

## Submit for approval
1. Branding: app name MenCra, support email, home page https://mencra.com, privacy https://mencra.com/privacy, terms https://mencra.com/terms. Verify the mencra.com domain in Search Console with the same Google account.
2. Data access: add exactly the scopes below. Check the label (sensitive / restricted) the Console shows for each.
3. Record a demo video (YouTube, Unlisted), then press "Submit for verification".

| Scope | Justification to paste |
|---|---|
| gmail.send | The user connects their own Gmail so MenCra can send outreach emails they approved, from their address. MenCra needs send only and does not read the inbox. |
| calendar.events | When a lead asks for a call, MenCra reads free times and creates the event with a Google Meet link in the user's calendar. Read-only access cannot create the event. |
| webmasters.readonly | MenCra shows the user which searches bring visitors to their site and uses them to choose article topics. Read only. |
| analytics.readonly | MenCra shows the user their own site traffic in reports. Read only. |
| business.manage (only if you keep "Also connect Business Profile") | MenCra reads the user's business listing details. |
| openid, email | To show which Google account is connected. |

### Decision for you: `gmail.readonly` (reading replies)
Google classes it as **restricted**. It needs a yearly paid security assessment (CASA). Recommended: leave it out of this first submission. Sending, Calendar and Search Console can then be approved without the assessment. The product only asks for it when a user presses "Allow it to read replies".

### Demo video script (about 3 minutes)
1. Show mencra.com, the address bar, and the privacy link in the footer.
2. Sign in, open Connect, press Connect Google. Show the whole consent screen with the client ID in the address bar, language English.
3. Calendar: a test lead asks for a call; show the event and Meet link created in Google Calendar.
4. Search Console / Analytics: pick the site and show the numbers in MenCra.
5. Connect Gmail: approve an email, send it to your own address, show it arriving.
6. Show Disconnect.

## After Google approves
In Vercel set `NEXT_PUBLIC_GOOGLE_VERIFIED=1` and redeploy. All "not approved" notices disappear.

## Test A8 (this closes P1)
With a Google account that is not a test user: connect Calendar and Gmail. No "Access blocked" screen.

Sources: https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification , https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification , https://support.google.com/cloud/answer/13804565
