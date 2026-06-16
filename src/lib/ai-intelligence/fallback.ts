import type { DailyDigest } from "./types";
import { createPromptPowerLibrary } from "./prompt-library";

export function createFallbackDigest(date = new Date().toISOString().slice(0, 10)): DailyDigest {
  const generatedAt = new Date().toISOString();

  const digest: DailyDigest = {
    date,
    generatedAt,
    metrics: [
      { label: "Signals reviewed", value: "0", change: "Run update", tone: "neutral" },
      { label: "High confidence", value: "0%", change: "0", tone: "neutral" },
      { label: "New today", value: "0", change: "0", tone: "neutral" },
      { label: "Declining", value: "0", change: "0", tone: "neutral" },
    ],
    trends: [
      {
        id: "fallback-trend",
        title: "Daily intelligence pipeline is ready for source updates",
        status: "New today",
        score: 60,
        confidence: "Medium",
        source: "Local fallback",
        sourceUrls: [],
        summary:
          "Run the update endpoint to fetch live GitHub and RSS signals, then the dashboard will replace this starter brief with source-backed trends.",
      },
    ],
    promptTips: [
      {
        id: "fallback-prompt",
        title: "Use source-grounded prompts for trend analysis",
        tool: "GPT, Claude, Gemini",
        pattern:
          "Ask for claims, source links, dates, uncertainty, and a short implication for each trend.",
        example:
          "Summarize these AI signals. For every claim include source, date, confidence, and why it matters.",
        sourceUrls: [],
      },
    ],
    tools: [
      {
        id: "fallback-tool-gpt",
        name: "GPT",
        bestFor: "Structured reasoning, coding help, and content transformation.",
        useWhen: "You need a fast general assistant for turning raw signals into useful briefs.",
        caution: "Verify current product and API details before publishing.",
        sourceUrls: [],
      },
      {
        id: "fallback-tool-claude",
        name: "Claude",
        bestFor: "Long-context review and careful synthesis.",
        useWhen: "You need to digest large source material into a nuanced decision summary.",
        caution: "Keep output format and acceptance criteria explicit.",
        sourceUrls: [],
      },
      {
        id: "fallback-tool-gemini",
        name: "Gemini",
        bestFor: "Google ecosystem and multimodal research workflows.",
        useWhen: "You need broad source exploration and Workspace-adjacent analysis.",
        caution: "Separate citations from inferred conclusions.",
        sourceUrls: [],
      },
    ],
    keywords: [
      {
        id: "fallback-keyword-context",
        keyword: "Context engineering",
        meaning: "Designing the full input environment, not just prompt wording.",
        sourceUrls: [],
      },
      {
        id: "fallback-keyword-agent",
        keyword: "Agent traces",
        meaning: "Visible logs of agent tool calls and decisions for debugging.",
        sourceUrls: [],
      },
    ],
    sources: [
      {
        id: "github-llm",
        name: "GitHub",
        type: "Code",
        coverage: "Repos, stars, topics, README signals",
        health: "Active",
      },
      {
        id: "openai-news",
        name: "OpenAI News",
        type: "RSS",
        coverage: "Official product and research updates",
        health: "Active",
      },
      {
        id: "huggingface-blog",
        name: "Hugging Face Blog",
        type: "RSS",
        coverage: "Technical posts and model ecosystem updates",
        health: "Active",
      },
      {
        id: "deepmind-blog",
        name: "Google DeepMind",
        type: "RSS",
        coverage: "Research and model updates",
        health: "Active",
      },
      {
        id: "arxiv-ai",
        name: "arXiv cs.AI",
        type: "RSS",
        coverage: "Daily artificial intelligence papers",
        health: "Active",
      },
    ],
  };

  return {
    ...digest,
    promptLibrary: createPromptPowerLibrary({ digest }),
  };
}
