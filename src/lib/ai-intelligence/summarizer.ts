import type {
  KeywordEntry,
  PromptTip,
  RawSignal,
  SummarizedDigestParts,
  ToolGuidance,
  TrendItem,
} from "./types";

interface ResponsesApiOutputText {
  output_text?: string;
  output?: Array<{
    content?: Array<{
      text?: string;
      type?: string;
    }>;
  }>;
}

function extractResponseText(response: ResponsesApiOutputText) {
  if (response.output_text) return response.output_text;

  return (
    response.output
      ?.flatMap((item) => item.content || [])
      .map((content) => content.text || "")
      .join("")
      .trim() || ""
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function asString(value: unknown, fallback = "") {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function asNumber(value: unknown, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function asStringArray(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function mapTrend(value: unknown, index: number): TrendItem | null {
  if (!isRecord(value)) return null;
  const title = asString(value.title);
  const summary = asString(value.summary);
  if (!title || !summary) return null;

  return {
    id: `ai-trend:${index}`,
    title,
    summary,
    status: ["Rising", "New today", "Still trending", "Declining"].includes(asString(value.status))
      ? (value.status as TrendItem["status"])
      : "New today",
    score: Math.max(0, Math.min(100, asNumber(value.score, 60))),
    confidence: ["High", "Medium", "Low"].includes(asString(value.confidence))
      ? (value.confidence as TrendItem["confidence"])
      : "Medium",
    source: asString(value.source, "AI summarizer"),
    sourceUrls: asStringArray(value.sourceUrls),
  };
}

function mapPromptTip(value: unknown, index: number): PromptTip | null {
  if (!isRecord(value)) return null;
  const title = asString(value.title);
  const pattern = asString(value.pattern);
  const example = asString(value.example);
  if (!title || !pattern || !example) return null;

  return {
    id: `ai-prompt:${index}`,
    title,
    tool: asString(value.tool, "GPT, Claude, Gemini"),
    pattern,
    example,
    sourceUrls: asStringArray(value.sourceUrls),
  };
}

function mapTool(value: unknown, index: number): ToolGuidance | null {
  if (!isRecord(value)) return null;
  const name = asString(value.name);
  const bestFor = asString(value.bestFor);
  const useWhen = asString(value.useWhen);
  if (!name || !bestFor || !useWhen) return null;

  return {
    id: `ai-tool:${index}`,
    name,
    bestFor,
    useWhen,
    caution: asString(value.caution, "Verify source-specific claims before production use."),
    sourceUrls: asStringArray(value.sourceUrls),
  };
}

function mapKeyword(value: unknown, index: number): KeywordEntry | null {
  if (!isRecord(value)) return null;
  const keyword = asString(value.keyword);
  const meaning = asString(value.meaning);
  if (!keyword || !meaning) return null;

  return {
    id: `ai-keyword:${index}`,
    keyword,
    meaning,
    sourceUrls: asStringArray(value.sourceUrls),
  };
}

function parseSummarizerJson(text: string): SummarizedDigestParts {
  const parsed = JSON.parse(text) as Record<string, unknown>;

  return {
    trends: Array.isArray(parsed.trends)
      ? parsed.trends.map(mapTrend).filter((item): item is TrendItem => Boolean(item)).slice(0, 8)
      : undefined,
    promptTips: Array.isArray(parsed.promptTips)
      ? parsed.promptTips.map(mapPromptTip).filter((item): item is PromptTip => Boolean(item)).slice(0, 5)
      : undefined,
    tools: Array.isArray(parsed.tools)
      ? parsed.tools.map(mapTool).filter((item): item is ToolGuidance => Boolean(item)).slice(0, 5)
      : undefined,
    keywords: Array.isArray(parsed.keywords)
      ? parsed.keywords.map(mapKeyword).filter((item): item is KeywordEntry => Boolean(item)).slice(0, 10)
      : undefined,
  };
}

export async function summarizeWithOpenAI(signals: RawSignal[]): Promise<SummarizedDigestParts | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const sourcePack = signals.slice(0, 18).map((signal) => ({
    title: signal.title,
    source: signal.sourceName,
    type: signal.sourceType,
    url: signal.url,
    content: signal.content.slice(0, 500),
    rawScore: signal.rawScore,
  }));

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-5.5",
      instructions:
        "Create a concise daily AI intelligence digest from source-backed signals. Use only supplied sources. Do not invent facts. Prefer practical guidance for builders.",
      input: [
        {
          role: "user",
          content: `Return JSON with keys trends, promptTips, tools, keywords. Trends need title, summary, status, score, confidence, source, sourceUrls. Prompt tips need title, tool, pattern, example, sourceUrls. Tools need name, bestFor, useWhen, caution, sourceUrls. Keywords need keyword, meaning, sourceUrls.\n\nSignals:\n${JSON.stringify(sourcePack)}`,
        },
      ],
      text: {
        format: { type: "json_object" },
        verbosity: "low",
      },
      reasoning: {
        effort: "low",
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI summarizer ${response.status}`);
  }

  const data = (await response.json()) as ResponsesApiOutputText;
  const text = extractResponseText(data);
  if (!text) return null;

  return parseSummarizerJson(text);
}

export async function summarizeSignals(signals: RawSignal[]): Promise<SummarizedDigestParts | null> {
  try {
    return await summarizeWithOpenAI(signals);
  } catch {
    return null;
  }
}
