import type { LandingAiCompetitorInsights, LandingCompetitorSet } from "./analyzer";

type Environment = {
  OPENAI_API_KEY?: string;
  OPENAI_MODEL?: string;
};

type CreateAiCompetitorInsightsOptions = {
  primaryContent: string;
  competitorSet: LandingCompetitorSet;
  env?: Environment;
  fetcher?: typeof fetch;
};

const OPENAI_RESPONSES_URL = "https://api.openai.com/v1/responses";
const DEFAULT_MODEL = "gpt-5.5";

const competitorInsightsSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "strongestCompetitor",
    "biggestPositioningGap",
    "headlineRewrite",
    "ctaRewrite",
    "proofRecommendation",
    "adapt",
    "avoid",
  ],
  properties: {
    strongestCompetitor: { type: "string" },
    biggestPositioningGap: { type: "string" },
    headlineRewrite: { type: "string" },
    ctaRewrite: { type: "string" },
    proofRecommendation: { type: "string" },
    adapt: {
      type: "array",
      minItems: 3,
      maxItems: 3,
      items: { type: "string" },
    },
    avoid: {
      type: "array",
      minItems: 3,
      maxItems: 3,
      items: { type: "string" },
    },
  },
} as const;

function extractOutputText(responseBody: unknown) {
  if (typeof responseBody !== "object" || responseBody === null) {
    throw new Error("OpenAI response was empty.");
  }

  if ("output_text" in responseBody && typeof responseBody.output_text === "string") {
    return responseBody.output_text;
  }

  const output = "output" in responseBody ? responseBody.output : undefined;
  if (!Array.isArray(output)) {
    throw new Error("OpenAI response did not include output text.");
  }

  const text = output
    .flatMap((item) => {
      if (typeof item !== "object" || item === null || !("content" in item) || !Array.isArray(item.content)) {
        return [];
      }

      return (item.content as unknown[])
        .map((contentItem: unknown) => {
          if (typeof contentItem !== "object" || contentItem === null || !("text" in contentItem)) {
            return "";
          }

          return typeof contentItem.text === "string" ? contentItem.text : "";
        })
        .filter(Boolean);
    })
    .join("");

  if (!text) {
    throw new Error("OpenAI response did not include output text.");
  }

  return text;
}

function normalizeInsights(payload: LandingAiCompetitorInsights): LandingAiCompetitorInsights {
  if (!Array.isArray(payload.adapt) || payload.adapt.length !== 3) {
    throw new Error("AI competitor insights must include exactly 3 adapt items.");
  }

  if (!Array.isArray(payload.avoid) || payload.avoid.length !== 3) {
    throw new Error("AI competitor insights must include exactly 3 avoid items.");
  }

  return {
    strongestCompetitor: payload.strongestCompetitor,
    biggestPositioningGap: payload.biggestPositioningGap,
    headlineRewrite: payload.headlineRewrite,
    ctaRewrite: payload.ctaRewrite,
    proofRecommendation: payload.proofRecommendation,
    adapt: payload.adapt,
    avoid: payload.avoid,
  };
}

function buildInstructions() {
  return [
    "You are a senior positioning strategist and conversion rate optimization expert.",
    "Compare the primary landing page against the ranked competitors.",
    "Return practical strategy, not generic marketing advice.",
    "The output must help the primary page beat the competitors without copying them.",
  ].join(" ");
}

function buildInput(primaryContent: string, competitorSet: LandingCompetitorSet) {
  return [
    "Primary landing page content:",
    primaryContent.slice(0, 8_000),
    "",
    "Rule-based competitor ranking:",
    `Strongest competitor: ${competitorSet.strongestCompetitorUrl}`,
    `Biggest gap: ${competitorSet.biggestGap}`,
    ...competitorSet.comparisons.flatMap((comparison, index) => [
      "",
      `Competitor ${index + 1}: ${comparison.competitorUrl}`,
      `Offer: ${comparison.competitorOffer}`,
      `Score: ${comparison.overallScore}`,
      `Headline winner: ${comparison.headlineWinner}`,
      `CTA winner: ${comparison.ctaWinner}`,
      `Proof winner: ${comparison.proofWinner}`,
      `Rule-based adapt: ${comparison.adapt}`,
      `Rule-based avoid: ${comparison.avoid}`,
    ]),
  ].join("\n");
}

export async function createAiCompetitorInsights({
  primaryContent,
  competitorSet,
  env,
  fetcher,
}: CreateAiCompetitorInsightsOptions): Promise<LandingAiCompetitorInsights | null> {
  const runtimeEnv = env || process.env;
  const apiKey = runtimeEnv.OPENAI_API_KEY;

  if (!apiKey || !competitorSet.comparisons.length) {
    return null;
  }

  try {
    const response = await (fetcher || fetch)(OPENAI_RESPONSES_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: runtimeEnv.OPENAI_MODEL || DEFAULT_MODEL,
        instructions: buildInstructions(),
        input: buildInput(primaryContent, competitorSet),
        text: {
          format: {
            type: "json_schema",
            name: "landing_page_competitor_strategy",
            strict: true,
            schema: competitorInsightsSchema,
          },
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI request failed with ${response.status}.`);
    }

    const responseBody = await response.json();
    return normalizeInsights(JSON.parse(extractOutputText(responseBody)) as LandingAiCompetitorInsights);
  } catch {
    return null;
  }
}
