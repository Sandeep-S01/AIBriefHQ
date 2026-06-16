import { analyzeLandingPage, type LandingAnalysis, type LandingAnalysisInput } from "./analyzer.ts";

type Environment = {
  OPENAI_API_KEY?: string;
  OPENAI_MODEL?: string;
};

type CreateLandingAnalysisOptions = LandingAnalysisInput & {
  env?: Environment;
  fetcher?: typeof fetch;
};

type AiRoastPayload = Pick<
  LandingAnalysis,
  "detectedOffer" | "audience" | "conversionScore" | "roast" | "blockers" | "recommendations"
>;

const OPENAI_RESPONSES_URL = "https://api.openai.com/v1/responses";
const DEFAULT_MODEL = "gpt-5.5";

const aiRoastSchema = {
  type: "object",
  additionalProperties: false,
  required: ["detectedOffer", "audience", "conversionScore", "roast", "blockers", "recommendations"],
  properties: {
    detectedOffer: { type: "string" },
    audience: { type: "string" },
    conversionScore: { type: "number", minimum: 0, maximum: 100 },
    roast: {
      type: "array",
      minItems: 4,
      maxItems: 7,
      items: { type: "string" },
    },
    blockers: {
      type: "array",
      minItems: 1,
      maxItems: 6,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["area", "severity", "finding"],
        properties: {
          area: { type: "string" },
          severity: { type: "string", enum: ["High", "Medium", "Low"] },
          finding: { type: "string" },
        },
      },
    },
    recommendations: {
      type: "array",
      minItems: 10,
      maxItems: 10,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "why", "action"],
        properties: {
          title: { type: "string" },
          why: { type: "string" },
          action: { type: "string" },
        },
      },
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

function normalizeAiPayload(payload: AiRoastPayload, fallback: LandingAnalysis): AiRoastPayload {
  if (!Array.isArray(payload.recommendations) || payload.recommendations.length !== 10) {
    throw new Error("OpenAI response did not include exactly 10 recommendations.");
  }

  if (!Array.isArray(payload.roast) || payload.roast.length < 4) {
    throw new Error("OpenAI response did not include a complete roast.");
  }

  if (!Array.isArray(payload.blockers) || payload.blockers.length < 1) {
    throw new Error("OpenAI response did not include blockers.");
  }

  return {
    detectedOffer: payload.detectedOffer || fallback.detectedOffer,
    audience: payload.audience || fallback.audience,
    conversionScore: Math.max(0, Math.min(100, Math.round(Number(payload.conversionScore) || fallback.conversionScore))),
    roast: payload.roast.slice(0, 7),
    blockers: payload.blockers.slice(0, 6),
    recommendations: payload.recommendations.slice(0, 10),
  };
}

function buildInstructions() {
  return [
    "You are a world-class conversion rate optimization expert.",
    "Analyze the landing page content like a friendly, sharp, human CRO roast.",
    "Be specific to this page. Avoid generic advice.",
    "Return exactly 10 recommendations.",
    "Each recommendation must include a title, why it matters for this page, and the exact action to take.",
  ].join(" ");
}

function buildInput(content: string, fallback: LandingAnalysis) {
  return [
    `Rule-based baseline offer: ${fallback.detectedOffer}`,
    `Rule-based audience: ${fallback.audience}`,
    `Rule-based blockers: ${fallback.blockers.map((blocker) => `${blocker.area}: ${blocker.finding}`).join(" | ")}`,
    "",
    "Landing page content:",
    content.slice(0, 12_000),
  ].join("\n");
}

async function requestAiRoast({
  apiKey,
  model,
  content,
  fallback,
  fetcher,
}: {
  apiKey: string;
  model: string;
  content: string;
  fallback: LandingAnalysis;
  fetcher: typeof fetch;
}) {
  const response = await fetcher(OPENAI_RESPONSES_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      instructions: buildInstructions(),
      input: buildInput(content, fallback),
      text: {
        format: {
          type: "json_schema",
          name: "landing_page_cro_roast",
          strict: true,
          schema: aiRoastSchema,
        },
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI request failed with ${response.status}.`);
  }

  const responseBody = await response.json();
  return normalizeAiPayload(JSON.parse(extractOutputText(responseBody)) as AiRoastPayload, fallback);
}

export async function createLandingAnalysis(options: CreateLandingAnalysisOptions): Promise<LandingAnalysis> {
  const fallback = analyzeLandingPage(options);
  const env = options.env || process.env;
  const apiKey = env.OPENAI_API_KEY;

  if (!apiKey) {
    return fallback;
  }

  try {
    const aiPayload = await requestAiRoast({
      apiKey,
      model: env.OPENAI_MODEL || DEFAULT_MODEL,
      content: options.content,
      fallback,
      fetcher: options.fetcher || fetch,
    });

    return {
      ...fallback,
      ...aiPayload,
      analysisMode: "ai-enhanced",
    };
  } catch {
    return fallback;
  }
}
