import assert from "node:assert/strict";
import test from "node:test";
import { createLandingAnalysis } from "./ai-roast.ts";

const content =
  "AIBriefHQ daily AI briefing for builders. It scans trusted AI sources every morning and turns noisy updates into trends, prompt tips, tool guidance, source proof, and recommendations.";

test("createLandingAnalysis uses rule-based mode when no OpenAI API key exists", async () => {
  const analysis = await createLandingAnalysis({
    content,
    env: {},
  });

  assert.equal(analysis.analysisMode, "rule-based");
  assert.equal(analysis.recommendations.length, 10);
});

test("createLandingAnalysis upgrades to ai-enhanced mode when OpenAI returns valid JSON", async () => {
  const fakeFetch: typeof fetch = async () =>
    new Response(
      JSON.stringify({
        output_text: JSON.stringify({
          detectedOffer: "Daily AI briefing for busy builders",
          audience: "AI product teams",
          conversionScore: 81,
          roast: [
            "Your page has a useful product, but it hides the daily habit.",
            "The strongest asset is the source-backed workflow.",
            "The CTA needs to sound like a five-minute morning win.",
            "The copy should separate trends, prompts, and tools.",
          ],
          blockers: [
            {
              area: "Offer clarity",
              severity: "Medium",
              finding: "The offer is useful but not framed as a daily operating advantage.",
            },
          ],
          recommendations: Array.from({ length: 10 }, (_, index) => ({
            title: `AI recommendation ${index + 1}`,
            why: "This is tied to the page's current positioning.",
            action: "Rewrite this section with a concrete outcome and a visible proof point.",
          })),
        }),
      }),
      { status: 200, headers: { "content-type": "application/json" } }
    );

  const analysis = await createLandingAnalysis({
    content,
    env: { OPENAI_API_KEY: "test-key", OPENAI_MODEL: "gpt-5.5" },
    fetcher: fakeFetch,
  });

  assert.equal(analysis.analysisMode, "ai-enhanced");
  assert.equal(analysis.detectedOffer, "Daily AI briefing for busy builders");
  assert.equal(analysis.recommendations.length, 10);
});

test("createLandingAnalysis falls back to rule-based mode when OpenAI fails", async () => {
  const failingFetch: typeof fetch = async () =>
    new Response(JSON.stringify({ error: { message: "bad request" } }), { status: 400 });

  const analysis = await createLandingAnalysis({
    content,
    env: { OPENAI_API_KEY: "test-key" },
    fetcher: failingFetch,
  });

  assert.equal(analysis.analysisMode, "rule-based");
  assert.equal(analysis.recommendations.length, 10);
});
