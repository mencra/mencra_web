/** What a custom website needs so MenCra can publish to it: the endpoint code and the prompt for an AI coding tool.
 *  Plain module. The request described here is what lib/publish.ts and agent-server/src/lib/publish.ts really send;
 *  change them together. Nothing here is secret: the website only checks MenCra's signature with a public key. */

export const ENDPOINT_PATH = "/api/mencra-content";

export type SiteKeys = { account: string; publicKey: string };

const verifyRules = `Accept a request only if ALL of these are true, otherwise reply 401:
1. The header X-MenCra-Signature-Ed25519 (base64) is a valid Ed25519 signature of the RAW request body for MenCra's public key.
2. "account" in the body equals my account ID. (Other MenCra customers are signed with the same key, so this check is essential.)
3. "sentAt" in the body is less than 10 minutes old.`;

export function aiPrompt({ account, publicKey }: SiteKeys): string {
  return `Add an endpoint to my website so that MenCra (mencra.com) can publish articles to it.

IMPORTANT: publish into the blog my website ALREADY has.
1. First find my existing blog / posts / articles section: its list page, its single-post page, and where the posts are stored (database, CMS or files).
2. Save every MenCra article in that SAME place, so it appears in the same list, with the same design and the same URL pattern as my other posts.
3. Do NOT create a second blog or a new section beside it. If you find more than one candidate (for example /blog and /news), ask me which one to use before writing code.
4. Only if the site has no blog at all, add a /blog list page and /blog/[slug] page in the site's existing design.

Endpoint: POST ${ENDPOINT_PATH}

These two values are not secrets. Put them in the code as constants; no environment variable is needed:
MenCra public key (Ed25519, base64 SPKI/DER): ${publicKey}
My account ID: ${account}

${verifyRules}

Bodies (all also carry "account" and "sentAt"):
1. Connection test: {"type":"ping"}
2. New article:     {"id":"<string>","type":"article","title":"<string>","body":"<MARKDOWN>",
     "slug":"<string>","canonical":"<full page address, may be missing>","metaTitle":"<string>","metaDescription":"<string>",
     "author":{"name":"<string>"} or null,"datePublished":"<ISO date>","dateModified":"<ISO date>",
     "faq":[{"q":"...","a":"..."}],"sources":["https://..."],
     "images":[{"slot":"hero","url":"https://...","alt":"<string>","anchor":"<heading or null>"}]}
   ("images", "faq" and "sources" may be missing or empty.)
3. Remove article:  the same "id" with {"action":"unpublish"} and "body": null

Requirements:
- "ping": reply 200 with the JSON {"uses":["slug","canonical","metaTitle","metaDescription","author","dateModified","images"]} listing the fields your code really uses, and change nothing.
- Use the fields as sent: the page address ends with "slug"; the canonical tag is "canonical" (or the page's own address when missing, never the home page); the meta description is "metaDescription" (never cut from the text); show one author line, from "author" (none when null); show every image.
- Reply to a new article with the JSON {"url":"<the full address of the page>"}.
- New article: convert the markdown to safe HTML (no raw HTML or scripts), save it under "slug" with my existing blog posts under the given "id" (the same id again updates the same article), and add it to the sitemap.
- "unpublish": remove or hide the article with that id.
- Keep the change small. If a database table or column is needed, create it yourself if you can, otherwise give me the exact steps.
- Deploy it if you can, then tell me which files you changed and which blog page the articles will appear on.`;
}

export const nextRoute = ({ account, publicKey }: SiteKeys) => `// app${ENDPOINT_PATH}/route.ts
import crypto from "crypto";

const KEY = crypto.createPublicKey({ key: Buffer.from("${publicKey}", "base64"), format: "der", type: "spki" });
const ACCOUNT = "${account}";

export async function POST(req: Request) {
  const raw = await req.text();
  // 1. Check that the request really came from MenCra, for this website
  const sig = Buffer.from(req.headers.get("x-mencra-signature-ed25519") ?? "", "base64");
  if (!crypto.verify(null, Buffer.from(raw), KEY, sig)) return new Response("bad signature", { status: 401 });
  const data = JSON.parse(raw);
  if (data.account !== ACCOUNT || !(Date.now() - Date.parse(data.sentAt) < 600_000)) return new Response("not for this site", { status: 401 });

  if (data.type === "ping") return Response.json({ uses: [] }); // list the fields your code uses: "slug","canonical","metaDescription",...
  if (data.action === "unpublish") {
    // TODO: delete or hide the article with data.id
  } else {
    // TODO: save data.id, data.slug, data.title, data.body (markdown), data.metaDescription, data.canonical,
    // data.author and data.images in the SAME place your existing blog posts are stored
  }
  return new Response("ok");
}`;

export const expressRoute = ({ account, publicKey }: SiteKeys) => `// Node / Express (needs the raw body)
const crypto = require("crypto");
const KEY = crypto.createPublicKey({ key: Buffer.from("${publicKey}", "base64"), format: "der", type: "spki" });

app.post("${ENDPOINT_PATH}", express.raw({ type: "application/json", limit: "2mb" }), (req, res) => {
  const sig = Buffer.from(req.get("x-mencra-signature-ed25519") || "", "base64");
  if (!crypto.verify(null, req.body, KEY, sig)) return res.sendStatus(401);
  const data = JSON.parse(req.body);
  if (data.account !== "${account}" || !(Date.now() - Date.parse(data.sentAt) < 600000)) return res.sendStatus(401);

  if (data.type !== "ping") {
    // TODO: save the article where your existing blog posts are stored (same blog page),
    // or remove it when data.action === "unpublish"
  }
  res.sendStatus(200);
});`;

export const phpRoute = ({ account, publicKey }: SiteKeys) => `<?php // ${ENDPOINT_PATH}
$raw = file_get_contents('php://input');
$key = substr(base64_decode('${publicKey}'), -32);
$sig = base64_decode($_SERVER['HTTP_X_MENCRA_SIGNATURE_ED25519'] ?? '');
if (strlen($sig) !== 64 || !sodium_crypto_sign_verify_detached($sig, $raw, $key)) { http_response_code(401); exit; }

$data = json_decode($raw, true);
if (($data['account'] ?? '') !== '${account}' || time() - strtotime($data['sentAt'] ?? '') > 600) { http_response_code(401); exit; }
if (($data['type'] ?? '') !== 'ping') {
    // TODO: save the article where your existing blog posts are stored (same blog page),
    // or remove it when $data['action'] === 'unpublish'
}
echo 'ok';`;
