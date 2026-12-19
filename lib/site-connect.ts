/** What a custom website needs so MenCra can publish to it: the endpoint code and the prompt for an AI coding tool.
 *  Plain module. The request described here is what lib/publish.ts and agent-server/src/lib/publish.ts really send;
 *  change them together. The signing secret is never put inside the prompt, so it is not pasted into a chat tool. */

export const ENDPOINT_PATH = "/api/mencra-content";

const CONTRACT = `MenCra sends a POST request with a JSON body to one URL on my website.

Header: X-MenCra-Signature = "sha256=" + HMAC-SHA256(raw request body, MENCRA_WEBHOOK_SECRET), hex.

Bodies:
1. Connection test: {"type":"ping","sentAt":"<ISO date>"}
2. New article:     {"id":"<string>","type":"article","title":"<string>","body":"<MARKDOWN>","images":[{"slot":"hero","url":"https://...","alt":"<string>","anchor":"<heading or null>"}]}
   ("images" may be missing or empty.)
3. Remove article:  the same "id" with {"action":"unpublish"} and "body": null

Reply with status 200 when the request was handled, 401 when the signature does not match.`;

export function aiPrompt(): string {
  return `Add an endpoint to my website so that MenCra (mencra.com) can publish articles to it.

First look at this project: its framework, how blog posts or pages are stored and how they are rendered. Use what is already there. If there is no blog yet, add a simple /blog list page and /blog/[slug] page in the site's existing design.

Endpoint: POST ${ENDPOINT_PATH}

${CONTRACT}

Requirements:
- Verify the signature on the RAW body, with a constant-time comparison, before doing anything else.
- Read the secret from the environment variable MENCRA_WEBHOOK_SECRET. Never write it in the code. Add it to .env.example with an empty value; I will set the real value myself.
- "ping": reply 200 and change nothing.
- New article: convert the markdown to safe HTML (no raw HTML or scripts), make a slug from the title, save it under the given "id" (the same id again updates the same article), and add it to the sitemap.
- "unpublish": remove or hide the article with that id.
- Keep the change small and tell me which files you changed and what I must set before deploying.`;
}

export const NEXT_ROUTE = `// app${ENDPOINT_PATH}/route.ts
import crypto from "crypto";

export async function POST(req: Request) {
  const raw = await req.text();

  // 1. Check that the request really came from MenCra
  const expected = "sha256=" + crypto.createHmac("sha256", process.env.MENCRA_WEBHOOK_SECRET!).update(raw).digest("hex");
  const got = req.headers.get("x-mencra-signature") ?? "";
  if (got.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(got), Buffer.from(expected))) {
    return new Response("bad signature", { status: 401 });
  }

  const data = JSON.parse(raw);
  if (data.type === "ping") return new Response("ok");

  if (data.action === "unpublish") {
    // TODO: delete or hide the article with data.id
  } else {
    // TODO: save data.id, data.title, data.body (markdown) and data.images in your database or CMS
  }
  return new Response("ok");
}`;

export const EXPRESS_ROUTE = `// Node / Express (needs the raw body)
const crypto = require("crypto");

app.post("${ENDPOINT_PATH}", express.raw({ type: "application/json" }), (req, res) => {
  const expected = "sha256=" + crypto.createHmac("sha256", process.env.MENCRA_WEBHOOK_SECRET).update(req.body).digest("hex");
  const got = req.get("x-mencra-signature") || "";
  if (got.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(got), Buffer.from(expected))) return res.sendStatus(401);

  const data = JSON.parse(req.body);
  if (data.type !== "ping") {
    // TODO: save the article, or remove it when data.action === "unpublish"
  }
  res.sendStatus(200);
});`;

export const PHP_ROUTE = `<?php // ${ENDPOINT_PATH}
$raw = file_get_contents('php://input');
$expected = 'sha256=' . hash_hmac('sha256', $raw, getenv('MENCRA_WEBHOOK_SECRET'));
if (!hash_equals($expected, $_SERVER['HTTP_X_MENCRA_SIGNATURE'] ?? '')) { http_response_code(401); exit; }

$data = json_decode($raw, true);
if (($data['type'] ?? '') !== 'ping') {
    // TODO: save the article, or remove it when $data['action'] === 'unpublish'
}
echo 'ok';`;
