import assert from "node:assert/strict";
import test from "node:test";
import { buildVisualFindings, shouldCaptureScreenshot } from "./visual.ts";

test("shouldCaptureScreenshot only enables URL screenshots when explicitly configured", () => {
  assert.equal(
    shouldCaptureScreenshot({
      env: { ENABLE_SCREENSHOT_ANALYSIS: "true" },
      inputSource: "url",
      url: "https://example.com",
    }),
    true
  );
  assert.equal(
    shouldCaptureScreenshot({
      env: { ENABLE_SCREENSHOT_ANALYSIS: "true" },
      inputSource: "pasted",
      url: "https://example.com",
    }),
    false
  );
  assert.equal(
    shouldCaptureScreenshot({
      env: {},
      inputSource: "url",
      url: "https://example.com",
    }),
    false
  );
});

test("buildVisualFindings returns above-the-fold CRO checks", () => {
  const findings = buildVisualFindings({
    content: "AIBriefHQ Daily AI Briefing. We scan trusted AI sources every morning and turn noise into actions.",
    screenshotPath: "data/landing-analyses/screenshots/report.png",
    screenshotUrl: "/api/landing/analyze/report/screenshot",
  });

  assert.equal(findings.length >= 4, true);
  assert.equal(findings.some((finding) => finding.area === "CTA visibility"), true);
  assert.equal(findings.some((finding) => finding.area === "Trust visibility"), true);
});
