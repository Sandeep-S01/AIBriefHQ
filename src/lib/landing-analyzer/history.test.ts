import assert from "node:assert/strict";
import test from "node:test";
import { filterLandingAnalysisHistory, summarizeLandingAnalysisHistory } from "./history.ts";
import type { LandingAnalysis } from "./analyzer.ts";

function report(overrides: Partial<LandingAnalysis>): LandingAnalysis {
  return {
    id: "report-1",
    status: "completed",
    inputSource: "pasted",
    analysisMode: "rule-based",
    createdAt: "2026-06-16T10:00:00.000Z",
    detectedOffer: "AIBriefHQ daily brief",
    audience: "AI builders",
    conversionScore: 72,
    roast: [],
    blockers: [],
    visualFindings: [],
    recommendations: [],
    ...overrides,
  };
}

test("filterLandingAnalysisHistory matches query across offer, audience, and URL", () => {
  const reports = [
    report({ id: "one", detectedOffer: "AIBriefHQ daily brief", audience: "founders" }),
    report({ id: "two", detectedOffer: "Prompt vault", audience: "marketers", url: "https://example.com/prompts" }),
  ];

  const filtered = filterLandingAnalysisHistory(reports, { q: "prompt" });

  assert.deepEqual(
    filtered.map((item) => item.id),
    ["two"]
  );
});

test("filterLandingAnalysisHistory applies mode, score, competitor, and screenshot filters", () => {
  const reports = [
    report({
      id: "strong",
      analysisMode: "ai-enhanced",
      conversionScore: 84,
      competitorComparisons: { comparisons: [], strongestCompetitorUrl: "", biggestGap: "" },
      screenshot: {
        path: "data/landing-analyses/screenshots/strong.png",
        url: "/api/landing/analyze/strong/screenshot",
        width: 1440,
        height: 1200,
        capturedAt: "2026-06-16T10:00:00.000Z",
      },
    }),
    report({ id: "weak", conversionScore: 42 }),
  ];

  const filtered = filterLandingAnalysisHistory(reports, {
    mode: "ai-enhanced",
    score: "strong",
    competitors: "yes",
    screenshot: "yes",
  });

  assert.deepEqual(
    filtered.map((item) => item.id),
    ["strong"]
  );
});

test("summarizeLandingAnalysisHistory returns totals and average score", () => {
  const reports = [
    report({ id: "one", conversionScore: 80 }),
    report({
      id: "two",
      conversionScore: 60,
      competitorComparisons: { comparisons: [], strongestCompetitorUrl: "", biggestGap: "" },
      screenshot: {
        path: "data/landing-analyses/screenshots/two.png",
        url: "/api/landing/analyze/two/screenshot",
        width: 1440,
        height: 1200,
        capturedAt: "2026-06-16T10:00:00.000Z",
      },
    }),
  ];

  assert.deepEqual(summarizeLandingAnalysisHistory(reports), {
    total: 2,
    averageScore: 70,
    withCompetitors: 1,
    withScreenshots: 1,
  });
});
