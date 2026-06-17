import assert from "node:assert/strict";
import test from "node:test";
import { createAdminSessionValue, isAdminSessionValid } from "./admin-auth.ts";

test("createAdminSessionValue creates stable non-token cookie value", () => {
  const value = createAdminSessionValue("secret-token");

  assert.equal(value, createAdminSessionValue("secret-token"));
  assert.notEqual(value, "secret-token");
  assert.equal(value.length, 64);
});

test("isAdminSessionValid accepts only the expected hashed token", () => {
  const session = createAdminSessionValue("secret-token");

  assert.equal(isAdminSessionValid(session, "secret-token"), true);
  assert.equal(isAdminSessionValid(session, "different-token"), false);
  assert.equal(isAdminSessionValid("", "secret-token"), false);
});
