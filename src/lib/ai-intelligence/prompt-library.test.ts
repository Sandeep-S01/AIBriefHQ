import assert from "node:assert/strict";
import test from "node:test";
import {
  createPromptPowerLibrary,
  filterPromptPowerLibrary,
  getToolPowerPrompt,
} from "./prompt-library.ts";
import type { DailyDigest, RawSignal, ToolGuidance } from "./types.ts";

const signals: RawSignal[] = [
  {
    id: "signal-gpt",
    sourceId: "openai-news",
    sourceName: "OpenAI News",
    sourceType: "rss",
    title: "GPT prompt engineering for structured analysis",
    url: "https://example.com/gpt",
    content: "Use GPT with context, constraints, examples, and output format.",
    rawScore: 20,
  },
  {
    id: "signal-claude",
    sourceId: "anthropic-docs",
    sourceName: "Anthropic Docs",
    sourceType: "docs",
    title: "Claude long-context prompting",
    url: "https://example.com/claude",
    content: "Claude works well with role, context, rubric, and careful synthesis.",
    rawScore: 18,
  },
];

const tools: ToolGuidance[] = [
  {
    id: "tool:gpt",
    name: "GPT",
    bestFor: "Structured reasoning and content transformation.",
    useWhen: "You need a general assistant that follows strict instructions.",
    caution: "Verify current facts.",
    sourceUrls: [],
  },
  {
    id: "tool:claude",
    name: "Claude",
    bestFor: "Long-context review and careful synthesis.",
    useWhen: "You need nuanced summaries from large material.",
    caution: "Keep criteria explicit.",
    sourceUrls: [],
  },
];

test("createPromptPowerLibrary creates powerful tool prompts and modifier categories", () => {
  const library = createPromptPowerLibrary({ signals, tools });

  assert.ok(library.toolPrompts.length >= 5);
  assert.ok(library.modifierCategories.length >= 6);
  assert.ok(library.modifierCategories.some((category) => category.title === "Structure & Formatting"));
  assert.ok(library.modifierCategories.some((category) => category.keywords.includes("step-by-step")));
  assert.ok(library.toolPrompts.some((prompt) => prompt.tool === "GPT" && prompt.prompt.includes("Output format")));
  assert.deepEqual(getToolPowerPrompt(library, "Claude")?.sourceUrls, ["https://example.com/claude"]);
});

test("filterPromptPowerLibrary narrows by query, tool, and modifier category", () => {
  const library = createPromptPowerLibrary({ signals, tools });

  const filtered = filterPromptPowerLibrary(library, {
    q: "repo",
    tool: "Cursor",
    category: "coding-debugging",
  });

  assert.deepEqual(
    filtered.toolPrompts.map((prompt) => prompt.tool),
    ["Cursor"]
  );
  assert.deepEqual(
    filtered.modifierCategories.map((category) => category.id),
    ["coding-debugging"]
  );
});

test("createPromptPowerLibrary can hydrate old digests that do not have promptLibrary", () => {
  const digest = {
    date: "2026-06-16",
    generatedAt: "2026-06-16T08:00:00.000Z",
    metrics: [],
    trends: [],
    promptTips: [],
    tools,
    keywords: [],
    sources: [],
  } satisfies Omit<DailyDigest, "promptLibrary">;

  const library = createPromptPowerLibrary({ digest });

  assert.equal(getToolPowerPrompt(library, "GPT")?.tool, "GPT");
});
