import { test } from "node:test";
import assert from "node:assert/strict";
import { publicError } from "./public-error";

test("database text is replaced, the app's own sentences pass through", () => {
  assert.equal(publicError('invalid input syntax for type uuid: "list"'), "Something went wrong on our side. Please try again.");
  assert.equal(publicError("Write what should change."), "Write what should change.");
  assert.equal(publicError(undefined), undefined);
});
