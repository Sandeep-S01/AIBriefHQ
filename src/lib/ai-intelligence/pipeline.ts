import crypto from "node:crypto";
import { fetchSignals } from "./fetchers";
import { createPromptPowerLibrary } from "./prompt-library";
import { summarizeSignals } from "./summarizer";
import { writeDailyDigest } from "./store";
import type {
  DailyDigest,
  DailyMetric,
  KeywordEntry,
  PromptTip,
  RawSignal,
  ToolGuidance,
  TrendItem,
  TrendStatus,
} from "./types";

const stopWords = new Set([
  "about",
  "after",
  "also",
  "and",
  "are",
  "for",
  "from",
  "how",
  "into",
  "new",
  "not",
  "that",
  "the",
  "this",
  "use",
  "with",
  "your",
]);

const toolNames = ["GPT", "Claude", "Gemini", "Cursor", "Copilot", "Hugging Face"];

function idFor(prefix: string, value: string) {
  return `${prefix}:${crypto.createHash("sha1").update(value).digest("hex").slice(0, 12)}`;
}

function extractKeywords(text: string) {
  const counts = new Map<string, number>();
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !stopWords.has(word));

  for (const word of words) counts.set(word, (counts.get(word) || 0) + 1);

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 14)
    .map(([word]) => word);
}

function scoreSignal(signal: RawSignal) {
  const keywordBoost = extractKeywords(`${signal.title} ${signal.content}`).filter((keyword) =>
    ["agent", "agents", "ai", "coding", "gpt", "llm", "model", "models", "prompt", "rag"].includes(keyword)
  ).length;
  const raw = Math.log10(signal.rawScore + 1) * 30;
  const sourceWeight = signal.sourceType === "github" ? 1.2 : 0.85;
  return Math.round((raw + keywordBoost * 8 + 8) * sourceWeight);
}

function statusFor(score: number): TrendStatus {
  if (score >= 105) return "Rising";
  if (score >= 75) return "Still trending";
  if (score >= 35) return "New today";
  return "Declining";
}

function confidenceFor(score: number): TrendItem["confidence"] {
  if (score >= 85) return "High";
  if (score >= 45) return "Medium";
  return "Low";
}

function buildSummary(signal: RawSignal) {
  const text = signal.content.length > 180 ? `${signal.content.slice(0, 177)}...` : signal.content;
  return text || `A current AI signal from ${signal.sourceName}.`;
}

function createTrends(signals: RawSignal[]): TrendItem[] {
  return signals
    .map((signal) => {
      const score = scoreSignal(signal);
      return {
        id: idFor("trend", signal.id),
        title: signal.title,
        status: statusFor(score),
        score,
        confidence: confidenceFor(score),
        source: signal.sourceName,
        sourceUrls: signal.url ? [signal.url] : [],
        summary: buildSummary(signal),
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);
}

function createPromptTips(signals: RawSignal[]): PromptTip[] {
  const promptSignals = signals.filter((signal) => /prompt|agent|workflow|coding|context|instruction/i.test(`${signal.title} ${signal.content}`));
  const selected = promptSignals.length > 0 ? promptSignals.slice(0, 4) : signals.slice(0, 3);

  return selected.map((signal) => ({
    id: idFor("prompt", signal.id),
    title: `Use ${extractKeywords(signal.title)[0] || "source"} context before asking for output`,
    tool: "GPT, Claude, Gemini",
    pattern:
      "Give the model source context, task goal, constraints, output format, and a verification checklist before requesting the final answer.",
    example: `Using this source: ${signal.title}. Summarize the change, why it matters, who should care, and what to try next. Include confidence and source link.`,
    sourceUrls: signal.url ? [signal.url] : [],
  }));
}

function createToolGuidance(signals: RawSignal[]): ToolGuidance[] {
  return toolNames.slice(0, 4).map((name) => {
    const matched = signals.find((signal) => new RegExp(name.replace(" ", "\\s*"), "i").test(`${signal.title} ${signal.content}`));
    const sourceUrls = matched?.url ? [matched.url] : [];

    if (name === "GPT") {
      return {
        id: "tool:gpt",
        name,
        bestFor: "Structured reasoning, coding help, content transformation, and operational brief writing.",
        useWhen: "You need a fast general assistant that can follow strict workflow instructions.",
        caution: "Verify recent API and product details before publishing.",
        sourceUrls,
      };
    }

    if (name === "Claude") {
      return {
        id: "tool:claude",
        name,
        bestFor: "Long-context review, careful synthesis, and policy-heavy analysis.",
        useWhen: "You need nuanced summaries from large source material.",
        caution: "Keep decision criteria and final format explicit.",
        sourceUrls,
      };
    }

    if (name === "Gemini") {
      return {
        id: "tool:gemini",
        name,
        bestFor: "Google ecosystem work, multimodal review, and broad research workflows.",
        useWhen: "You need source exploration or Workspace-adjacent analysis.",
        caution: "Separate cited facts from inferred recommendations.",
        sourceUrls,
      };
    }

    return {
      id: "tool:cursor-copilot",
      name: "Cursor / Copilot",
      bestFor: "Repo-aware coding, refactoring, and local implementation loops.",
      useWhen: "You need code changes tied to project structure and tests.",
      caution: "Review diffs carefully and keep edits scoped.",
      sourceUrls,
    };
  });
}

function createKeywords(signals: RawSignal[]): KeywordEntry[] {
  const allKeywords = new Map<string, { count: number; url: string }>();

  for (const signal of signals) {
    for (const keyword of extractKeywords(`${signal.title} ${signal.content}`).slice(0, 6)) {
      const previous = allKeywords.get(keyword) || { count: 0, url: signal.url };
      allKeywords.set(keyword, { count: previous.count + 1, url: previous.url || signal.url });
    }
  }

  return [...allKeywords.entries()]
    .sort((a, b) => b[1].count - a[1].count || a[0].localeCompare(b[0]))
    .slice(0, 8)
    .map(([keyword, meta]) => ({
      id: idFor("keyword", keyword),
      keyword,
      meaning: `A current AI term appearing across source signals. Track it for related projects, prompt patterns, tools, and product updates.`,
      sourceUrls: meta.url ? [meta.url] : [],
    }));
}

function createMetrics(signals: RawSignal[], trends: TrendItem[]): DailyMetric[] {
  const highConfidence = trends.filter((trend) => trend.confidence === "High").length;
  const highConfidenceRate = trends.length ? Math.round((highConfidence / trends.length) * 100) : 0;
  const newToday = trends.filter((trend) => trend.status === "New today" || trend.status === "Rising").length;
  const declining = trends.filter((trend) => trend.status === "Declining").length;

  return [
    { label: "Signals reviewed", value: String(signals.length), change: "+live", tone: "up" },
    { label: "High confidence", value: `${highConfidenceRate}%`, change: `${highConfidence}/${trends.length}`, tone: "up" },
    { label: "New today", value: String(newToday), change: "+today", tone: "up" },
    { label: "Declining", value: String(declining), change: declining ? "review" : "0", tone: declining ? "down" : "neutral" },
  ];
}

export async function runDailyUpdate(date = new Date().toISOString().slice(0, 10)): Promise<DailyDigest> {
  const { signals, sources } = await fetchSignals();
  const summarized = await summarizeSignals(signals);
  const trends = summarized?.trends?.length ? summarized.trends : createTrends(signals);
  const tools = summarized?.tools?.length ? summarized.tools : createToolGuidance(signals);
  const digest: DailyDigest = {
    date,
    generatedAt: new Date().toISOString(),
    metrics: createMetrics(signals, trends),
    trends,
    promptTips: summarized?.promptTips?.length ? summarized.promptTips : createPromptTips(signals),
    tools,
    keywords: summarized?.keywords?.length ? summarized.keywords : createKeywords(signals),
    promptLibrary: createPromptPowerLibrary({ signals, tools }),
    sources,
  };

  await writeDailyDigest(digest);
  return digest;
}
