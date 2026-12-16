# Mr. Email: how replies reach the assistant

A reply can arrive two ways. Both end in the same code (`lib/email/replies.ts`).

## A. Read from the sender's Gmail (works without a domain)

1. Google Cloud console, same project as the other Google connection: **Google Auth Platform → Data access → Add scope** `https://www.googleapis.com/auth/gmail.readonly`.
2. While the app is in "Testing", the account that connects must be listed under **Audience → Test users**. Google ends a Testing refresh token after 7 days, so reconnect weekly until the app is verified.
3. Email page → "Allow it to read replies to its own emails".

Mr. Email lists message ids from the last 3 days, keeps only those in a conversation it started, and opens just those.

## B. Delivered by our own domain: mencra.com (Cloudflare)

Every email Mr. Email sends carries its own private return address, `r-<18 hex characters>@mencra.com`, set as Reply-To.
One Cloudflare Worker receives everything sent to `@mencra.com`:

- `r-…@mencra.com` goes to the app (`/api/email/inbound`), which answers or hands it to a person, and puts a copy in the owner's inbox.
- Every other address (`info@`, `sales@`, `support@`, anything) is forwarded to the owner's real inbox, so these work as the company's official addresses.

`mencra.com` is already on Cloudflare (nameservers `razvan.ns.cloudflare.com`, `brenda.ns.cloudflare.com`); the website is on Vercel through its A records. Email Routing adds only MX and one SPF record, and does not touch the website.

### Steps (Cloudflare dashboard, about 10 minutes)

1. **Email → Email Routing → Get started** for `mencra.com`. Accept the MX and SPF records it offers.
   - If `mencra.com` already has an SPF (TXT `v=spf1 …`) record, merge them into one record; two SPF records break both.
2. **Destination addresses**: add the owner's real inbox (for example the Gmail used for sending) and click the confirmation link Cloudflare emails to it. A forward only works to a verified address.
3. **Workers & Pages → Create → Worker**, name it `mencra-mail`, paste the script below, deploy. Then **Settings → Variables**:
   - `INBOUND_URL` = `https://mencra.com/api/email/inbound`
   - `FORWARD_TO` = the verified inbox from step 2
   - `SECRET` (encrypt it) = a long random string, for example the output of `openssl rand -hex 24`
4. **Email Routing → Routing rules → Catch-all address → Send to a Worker → `mencra-mail`**, and switch the rule on.
5. **Vercel → Project → Settings → Environment Variables** (Production), then redeploy:
   - `EMAIL_REPLY_DOMAIN` = `mencra.com`
   - `EMAIL_INBOUND_SECRET` = the same value as the Worker's `SECRET`
6. **Railway → agent-server → Variables**: set `WEB_APP_URL` = `https://mencra.com`. The old `ai-automation-sass.vercel.app` address is disabled, and Mr. Email's five-minute heartbeat (and the Google data refresh) go through this address.

Check: send yourself a test from a lead address to `r-000000000000000000@mencra.com`; the Worker returns quietly and nothing appears (an unknown token is dropped on purpose). A real reply to a Mr. Email message shows up on the Email page under Replies within a minute.

```js
export default {
  async email(message, env) {
    const to = String(message.to || "").toLowerCase();
    // Replies to Mr. Email: hand them to the app.
    if (/^r-[a-f0-9]{18}@/.test(to)) {
      const buf = new Uint8Array(await new Response(message.raw).arrayBuffer());
      let bin = "";
      for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
      const res = await fetch(env.INBOUND_URL, {
        method: "POST",
        headers: { "content-type": "application/json", "x-email-secret": env.SECRET },
        body: JSON.stringify({ to, raw: btoa(bin) }),
      });
      // A failure here means the app did not take it: refuse, so the sender's mail server reports it instead of the reply vanishing.
      if (!res.ok) message.setReject("Temporary problem, please try again later.");
      return;
    }
    // info@, sales@, support@ and everything else: to the owner's real inbox.
    await message.forward(env.FORWARD_TO);
  },
};
```

Messages over about 4 MB are dropped by the app.

Sending from `info@mencra.com` (not only receiving) is a separate step: in Gmail, Settings → Accounts → "Send mail as", or a sending service with its own API key.
