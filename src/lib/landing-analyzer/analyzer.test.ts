import assert from "node:assert/strict";
import test from "node:test";
import { analyzeLandingPage } from "./analyzer.ts";

test("analyzeLandingPage returns a conversion roast with personalized recommendations", () => {
  const result = analyzeLandingPage({
    content: `
      AI Trends Daily
      Latest AI trends and insights.
      Total trends 8. Trending keywords 10. AI tools 10.
      Data sources 6.
    `,
  });

  assert.equal(result.status, "completed");
  assert.equal(result.roast.length >= 4, true);
  assert.equal(result.recommendations.length, 10);
  assert.equal(result.conversionScore < 70, true);
  assert.equal(result.detectedOffer.length > 0, true);
  assert.equal(result.recommendations.some((item) => item.title.includes("headline")), true);
  assert.equal(result.blockers.some((item) => item.area === "Offer clarity"), true);
});

test("analyzeLandingPage rejects tiny or empty page content", () => {
  assert.throws(
    () => analyzeLandingPage({ content: "AI" }),
    /at least 80 characters/i
  );
});
