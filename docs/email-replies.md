# Mr. Email: how replies reach the assistant

A reply can arrive two ways. Both end in the same code (`lib/email/replies.ts`).

## A. Read from the sender's Gmail (works today, no domain)

1. Google Cloud console, same project as the other Google connection: **Google Auth Platform → Data access → Add scope** `https://www.googleapis.com/auth/gmail.readonly`.
2. While the app is in "Testing", the account that connects must be listed under **Audience → Test users**. Google ends a Testing refresh token after 7 days, so reconnect weekly until the app is verified.
3. Email page → "Allow it to read replies to its own emails".

Mr. Email lists message ids from the last 3 days, keeps only those in a conversation it started, and opens just those.

## B. Delivered by our own domain (needs a domain on Cloudflare)

Replies go to a private address per email, `r-<token>@<EMAIL_REPLY_DOMAIN>`, set as Reply-To.

1. Put the domain on Cloudflare, enable **Email Routing**, and add a catch-all rule: **Send to a Worker**.
2. Create the Worker below. Set its variables `INBOUND_URL` = `https://<your app>/api/email/inbound` and `SECRET` (a secret).
3. Vercel env: `EMAIL_REPLY_DOMAIN` (e.g. `reply.example.com`) and `EMAIL_INBOUND_SECRET` (same value as the Worker's `SECRET`).

```js
export default {
  async email(message, env) {
    const buf = new Uint8Array(await new Response(message.raw).arrayBuffer());
    let bin = "";
    for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    await fetch(env.INBOUND_URL, {
      method: "POST",
      headers: { "content-type": "application/json", "x-email-secret": env.SECRET },
      body: JSON.stringify({ to: message.to, raw: btoa(bin) }),
    });
  },
};
```

Messages over about 4 MB are dropped. The owner gets a copy of each reply in their own inbox.
