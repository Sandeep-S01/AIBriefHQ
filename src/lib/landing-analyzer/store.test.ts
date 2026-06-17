import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { analyzeLandingPage } from "./analyzer.ts";
import { deleteLandingAnalysis, readLandingAnalysis, saveLandingAnalysis } from "./store.ts";

test("readLandingAnalysis returns a saved analysis by id", async () => {
  const analysis = analyzeLandingPage({
    content:
      "AIBriefHQ daily AI briefing for builders. It scans trusted AI sources every morning and turns noisy updates into trends, prompt tips, tool guidance, and source-backed recommendations.",
    inputSource: "pasted",
  });

  await saveLandingAnalysis(analysis);

  const saved = await readLandingAnalysis(analysis.id);

  assert.equal(saved?.id, analysis.id);
  assert.equal(saved?.detectedOffer, analysis.detectedOffer);
});

test("readLandingAnalysis returns null for unknown ids", async () => {
  const saved = await readLandingAnalysis("missing-analysis-id");

  assert.equal(saved, null);
});

test("deleteLandingAnalysis removes a saved report and its screenshot", async () => {
  const analysis = analyzeLandingPage({
    content:
      "AIBriefHQ daily AI briefing for builders. It scans trusted AI sources every morning and turns noisy updates into trends, prompt tips, tool guidance, and source-backed recommendations.",
    inputSource: "pasted",
  });
  const screenshotDir = path.join(process.cwd(), "data", "landing-analyses", "screenshots");
  await mkdir(screenshotDir, { recursive: true });
  const screenshotPath = path.join(screenshotDir, `${analysis.id}.png`);
  await writeFile(screenshotPath, "fake image", "utf8");
  analysis.screenshot = {
    path: screenshotPath,
    url: `/api/landing/analyze/${analysis.id}/screenshot`,
    width: 100,
    height: 100,
    capturedAt: new Date().toISOString(),
  };

  await saveLandingAnalysis(analysis);
  const result = await deleteLandingAnalysis(analysis.id);

  assert.equal(result.deleted, true);
  assert.equal(await readLandingAnalysis(analysis.id), null);
  await assert.rejects(() => readFile(screenshotPath, "utf8"), /ENOENT/);
});
