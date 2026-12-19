/** Run: npx tsx --test lib/chat-help.test.ts */
import { test } from "node:test";
import assert from "node:assert/strict";
import { asksWhatToDo, setupGuide, teamDown } from "./chat-help";

test("a new user's question is recognised in both languages", () => {
  for (const q of ["what should I do now?", "kiya karna ha mujhe", "ab kya karu", "how do I start"]) assert.ok(asksWhatToDo(q), q);
  for (const q of ["write an article", "kitne leads hai", "find me leads"]) assert.ok(!asksWhatToDo(q), q);
});

test("the guide matches the language and the setup, and errors carry no status code", () => {
  assert.match(setupGuide("kiya karna ha", null), /apni website ka address/);
  assert.match(setupGuide("what should I do", "https://a.com"), /website is added/);
  assert.doesNotMatch(teamDown("write an article") + teamDown("kiya hua"), /\b[45]\d\d\b/);
});
