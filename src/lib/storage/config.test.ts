import assert from "node:assert/strict";
import test from "node:test";
import { getStorageMode, hasSupabaseStorageConfig } from "./config.ts";

test("getStorageMode defaults to filesystem storage", () => {
  assert.equal(getStorageMode({}), "filesystem");
});

test("getStorageMode enables supabase only when requested", () => {
  assert.equal(getStorageMode({ AIBRIEFHQ_STORAGE: "supabase" }), "supabase");
});

test("hasSupabaseStorageConfig requires url and service role key", () => {
  assert.equal(hasSupabaseStorageConfig({ SUPABASE_URL: "https://example.supabase.co" }), false);
  assert.equal(
    hasSupabaseStorageConfig({
      SUPABASE_URL: "https://example.supabase.co",
      SUPABASE_SERVICE_ROLE_KEY: "service-role-key",
    }),
    true
  );
});
