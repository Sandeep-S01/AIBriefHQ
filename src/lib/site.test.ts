import assert from "node:assert/strict";
import test from "node:test";
import { getSiteUrl } from "./site.ts";

test("getSiteUrl prefers AIBriefHQ production base URL", () => {
  assert.equal(
    getSiteUrl({
      AIBRIEFHQ_BASE_URL: "https://aibriefhq.com/",
      AI_LABS_BASE_URL: "https://old.example.com",
      VERCEL_URL: "preview.vercel.app",
    }),
    "https://aibriefhq.com"
  );
});

test("getSiteUrl supports Vercel preview URLs and local fallback", () => {
  assert.equal(getSiteUrl({ VERCEL_URL: "aibriefhq-git-main.vercel.app" }), "https://aibriefhq-git-main.vercel.app");
  assert.equal(getSiteUrl({}), "http://localhost:3000");
});
