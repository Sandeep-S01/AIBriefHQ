import assert from "node:assert/strict";
import test from "node:test";
import { compareLandingPages, compareMultipleLandingPages } from "./compare.ts";

test("compareLandingPages identifies competitor strengths and specific adaptation guidance", () => {
  const comparison = compareLandingPages({
    primaryContent:
      "AIBriefHQ. Daily AI briefing for builders. We scan trusted sources every morning and turn AI noise into trends and recommendations.",
    competitorUrl: "https://competitor.example",
    competitorContent:
      "Know exactly what changed in AI today. Start your 5-minute brief. Trusted by 4,000 product teams. See sources, confidence, and examples.",
  });

  assert.equal(comparison.competitorUrl, "https://competitor.example");
  assert.equal(comparison.competitorOffer, "Know exactly what changed in AI today.");
  assert.equal(comparison.overallScore > 0, true);
  assert.equal(comparison.ctaWinner, "Competitor");
  assert.equal(comparison.proofWinner, "Competitor");
  assert.match(comparison.adapt, /competitor/i);
  assert.match(comparison.avoid, /copy/i);
});

test("compareMultipleLandingPages ranks up to three competitors and reports the biggest gap", () => {
  const result = compareMultipleLandingPages({
    primaryContent:
      "AIBriefHQ. Daily AI briefing for builders. We scan trusted sources every morning and turn AI noise into trends and recommendations.",
    competitors: [
      {
        url: "https://one.example",
        content: "AI news and tools for everyone.",
      },
      {
        url: "https://two.example",
        content:
          "Know exactly what changed in AI today. Start your 5-minute brief. Trusted by 4,000 product teams. See sources and confidence.",
      },
      {
        url: "https://three.example",
        content:
          "Stop wasting time on AI feeds. Get the daily executive AI brief with customer proof and research-backed recommendations.",
      },
      {
        url: "https://four.example",
        content: "This fourth competitor should not be included.",
      },
    ],
  });

  assert.equal(result.comparisons.length, 3);
  assert.equal(result.strongestCompetitorUrl, "https://two.example");
  assert.match(result.biggestGap, /proof|CTA|headline/i);
});

test("compareLandingPages can mark your page as stronger when it has CTA and proof", () => {
  const comparison = compareLandingPages({
    primaryContent:
      "Know what changed in AI today. Read today's 5-minute brief. Trusted source coverage, confidence scores, GitHub signals, and research feeds.",
    competitorUrl: "https://competitor.example",
    competitorContent: "AI news and tools for everyone.",
  });

  assert.equal(comparison.ctaWinner, "Your page");
  assert.equal(comparison.proofWinner, "Your page");
});
