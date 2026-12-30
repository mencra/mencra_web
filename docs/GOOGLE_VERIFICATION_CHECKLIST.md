# Google verification: what the owner submits (P1, P26)

1. Google Cloud Console → the project that holds the OAuth client → **OAuth consent screen**.
2. App name MenCra, support email support@mencra.com, developer contact email, app logo 120x120.
3. App domain: home page https://mencra.com, privacy https://mencra.com/privacy, terms https://mencra.com/terms. Authorised domain mencra.com.
4. Verify mencra.com in Google Search Console with the same Google account.
5. Scopes: list exactly the scopes the app asks for (see `lib/google.ts`). Give one plain sentence per scope on why it is needed.
6. Record an unlisted YouTube video: sign in on mencra.com, the Google consent screen with the client id in the address bar, and each scope being used.
7. Publishing status → **In production** → **Submit for verification**.
8. Gmail scopes marked restricted need a yearly security assessment (CASA). Google says which in its reply.
9. After approval set `NEXT_PUBLIC_GOOGLE_VERIFIED=1` and `NEXT_PUBLIC_EMAIL_LIVE=1` on Vercel.
10. Then test "Continue with Google" sign-up with a Google account that never used MenCra.
