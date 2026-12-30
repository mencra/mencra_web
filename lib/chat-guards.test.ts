import { test } from "node:test";
import assert from "node:assert/strict";
import { asksForLogo } from "./chat-guards";
import { yesWithoutPublishing, type PendingIntent } from "./chat-conversation";

test("an order to draw a logo is caught, a question about it is not", () => {
  for (const m of ["Create our official company logo image", "logo bana do", "please design a new logo"]) assert.ok(asksForLogo(m), m);
  for (const m of ["How do I load my logo?", "logo kaise lagaye?", "create an article", "kitne logo ko msg kiya"]) assert.ok(!asksForLogo(m), m);
});

const pending = (action: string, echo: string) => ({ v: 1, route: "task", action, echo, message: "" }) as PendingIntent;

test("yes that only forbids publishing confirms a writing order, not a publishing one", () => {
  assert.ok(yesWithoutPublishing("Yes, write it. Do not publish.", pending("writer.write_article", "Write one article")));
  assert.ok(!yesWithoutPublishing("Yes but don't publish", pending("publish.publish_article", "Publish it")));
  assert.ok(!yesWithoutPublishing("yes, no wait", pending("writer.write_article", "Write one article")));
});
