import assert from "node:assert/strict";
import test from "node:test";
import { isNavItemActive } from "./navigation.ts";

test("isNavItemActive only marks home active on the root route", () => {
  assert.equal(isNavItemActive("/", "/"), true);
  assert.equal(isNavItemActive("/", "/brief"), false);
});

test("isNavItemActive matches product routes and their detail children", () => {
  assert.equal(isNavItemActive("/brief", "/brief"), true);
  assert.equal(isNavItemActive("/analyze", "/analyze/history"), true);
  assert.equal(isNavItemActive("/prompts", "/brief"), false);
});

test("isNavItemActive does not mark same-page hash shortcuts active from pathname alone", () => {
  assert.equal(isNavItemActive("/brief#tools", "/brief"), false);
});
