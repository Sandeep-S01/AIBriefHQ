import assert from "node:assert/strict";
import test from "node:test";
import { compareMultipleLandingPages } from "./compare.ts";
import { createAiCompetitorInsights } from "./ai-competitor.ts";

const competitorSet = compareMultipleLandingPages({
  primaryContent:
    "AIBriefHQ. Daily AI briefing for builders. We scan trusted sources every morning and turn AI noise into trends and recommendations.",
  competitors: [
    {
      url: "https://competitor.example",
      content:
        "Know exactly what changed in AI today. Start your 5-minute brief. Trusted by 4,000 product teams. See sources and confidence.",
    },
  ],
});

test("createAiCompetitorInsights returns null when no OpenAI API key exists", async () => {
  const insights = await createAiCompetitorInsights({
    primaryContent: "AIBriefHQ daily briefing",
    competitorSet,
    env: {},
  });

  assert.equal(insights, null);
});

test("createAiCompetitorInsights returns normalized AI strategy when OpenAI succeeds", async () => {
  const fakeFetch: typeof fetch = async () =>
    new Response(
      JSON.stringify({
        output_text: JSON.stringify({
          strongestCompetitor: "https://competitor.example",
          biggestPositioningGap: "The competitor makes the daily habit more explicit.",
          headlineRewrite: "Know what changed in AI today and what to do next.",
          ctaRewrite: "Open today's 5-minute AI brief",
          proofRecommendation: "Put source count and confidence score beside the CTA.",
          adapt: ["Sharper daily habit framing", "More visible proof", "Specific CTA"],
          avoid: ["Copying generic AI news language", "Overloading the hero", "Hiding sources"],
        }),
      }),
      { status: 200, headers: { "content-type": "application/json" } }
    );

  const insights = await createAiCompetitorInsights({
    primaryContent: "AIBriefHQ daily briefing",
    competitorSet,
    env: { OPENAI_API_KEY: "test-key", OPENAI_MODEL: "gpt-5.5" },
    fetcher: fakeFetch,
  });

  assert.equal(insights?.strongestCompetitor, "https://competitor.example");
  assert.equal(insights?.adapt.length, 3);
  assert.equal(insights?.avoid.length, 3);
});

test("createAiCompetitorInsights returns null when OpenAI fails", async () => {
  const failingFetch: typeof fetch = async () =>
    new Response(JSON.stringify({ error: { message: "bad request" } }), { status: 400 });

  const insights = await createAiCompetitorInsights({
    primaryContent: "AIBriefHQ daily briefing",
    competitorSet,
    env: { OPENAI_API_KEY: "test-key" },
    fetcher: failingFetch,
  });

  assert.equal(insights, null);
});
