import type {
  DailyDigest,
  PromptModifierCategory,
  PromptPowerLibrary,
  RawSignal,
  ToolGuidance,
  ToolPowerPrompt,
} from "./types";

export type PromptLibraryFilters = {
  q?: string;
  tool?: string;
  category?: string;
};

const modifierCategories: PromptModifierCategory[] = [
  {
    id: "structure-formatting",
    title: "Structure & Formatting",
    description: "Power words that force the model to return scannable, usable output.",
    keywords: ["table", "checklist", "step-by-step", "bullet points", "JSON", "markdown", "summary first"],
    useWhen: "Use when output must be easy to copy, compare, review, or automate.",
    example: "Return a markdown table with columns for decision, reason, risk, and next action.",
  },
  {
    id: "analytical-thinking",
    title: "Analytical & Thinking",
    description: "Modifiers that push the model to evaluate, compare, prioritize, and reason.",
    keywords: ["analyze", "compare", "rank", "trade-offs", "root cause", "decision criteria", "confidence"],
    useWhen: "Use when the answer should explain why one option is better than another.",
    example: "Compare these options using decision criteria, trade-offs, confidence, and a final recommendation.",
  },
  {
    id: "context-persona",
    title: "Context & Persona",
    description: "Role, audience, goal, and operating context that make answers more specific.",
    keywords: ["act as", "for a founder", "audience", "goal", "constraints", "background", "assumptions"],
    useWhen: "Use when generic advice would be too shallow for the person using the answer.",
    example: "Act as a senior SaaS product strategist advising a founder with one engineer and a 30-day launch window.",
  },
  {
    id: "constraints-quality",
    title: "Constraints & Quality",
    description: "Limits and acceptance criteria that reduce vague, bloated, or unsafe answers.",
    keywords: ["must include", "avoid", "only use", "cite sources", "acceptance criteria", "edge cases", "verify"],
    useWhen: "Use when accuracy, scope control, or production readiness matters.",
    example: "Only use the provided sources. Flag uncertainty. Include edge cases and acceptance criteria.",
  },
  {
    id: "creativity-ideation",
    title: "Creativity & Ideation",
    description: "Prompt words for generating options without losing usefulness.",
    keywords: ["brainstorm", "unconventional", "10 variants", "angle", "hook", "positioning", "rewrite"],
    useWhen: "Use when you need many good options before choosing one direction.",
    example: "Generate 10 unconventional positioning angles, then rank the top 3 by clarity and conversion potential.",
  },
  {
    id: "coding-debugging",
    title: "Coding & Debugging",
    description: "Modifiers for implementation, review, refactoring, and technical diagnosis.",
    keywords: ["reproduce", "test first", "minimal fix", "diff", "repo context", "regression", "smoke test"],
    useWhen: "Use when working inside a real codebase where correctness matters more than explanation length.",
    example: "Use repo context, write the failing test first, make the minimal fix, then list verification commands.",
  },
  {
    id: "research-citation",
    title: "Research & Citation",
    description: "Terms that make research answers source-backed and time-aware.",
    keywords: ["latest", "source links", "published date", "quote limit", "evidence", "primary source", "confidence"],
    useWhen: "Use when facts may have changed or claims need traceability.",
    example: "Use primary sources, include dates, separate facts from inference, and rate confidence.",
  },
];

const baseToolPrompts: Array<Omit<ToolPowerPrompt, "sourceUrls">> = [
  {
    id: "power-prompt:gpt",
    tool: "GPT",
    bestFor: "Structured reasoning, coding help, operational planning, and content transformation.",
    modifiers: ["context-persona", "analytical-thinking", "structure-formatting", "constraints-quality"],
    whyPowerful:
      "GPT performs best when the task has a clear role, decision criteria, output contract, and verification step.",
    prompt:
      "Act as a senior operator for this task. Context: [paste situation, audience, goal, and constraints]. Task: [state the exact outcome]. Analyze the problem, identify missing assumptions, compare the best options, and recommend one path. Output format: summary first, then a table of options, then step-by-step actions, risks, and verification checklist. Constraints: avoid generic advice, flag uncertainty, and ask only for information that would materially change the answer.",
  },
  {
    id: "power-prompt:claude",
    tool: "Claude",
    bestFor: "Long-context synthesis, careful writing, policy review, and nuanced decision memos.",
    modifiers: ["context-persona", "analytical-thinking", "constraints-quality", "research-citation"],
    whyPowerful:
      "Claude is strongest when it receives the full context and a rubric for careful synthesis instead of a short vague ask.",
    prompt:
      "You are a careful senior reviewer. Read all context before answering. Goal: [decision or deliverable]. Audience: [who will use this]. Rubric: accuracy, nuance, completeness, risks, and actionability. First summarize the situation in 5 bullets, then identify contradictions or missing context, then provide a recommendation with confidence level. Use only the provided material unless clearly marked as inference. End with what to verify next.",
  },
  {
    id: "power-prompt:gemini",
    tool: "Gemini",
    bestFor: "Research workflows, multimodal review, Google ecosystem tasks, and broad exploration.",
    modifiers: ["research-citation", "structure-formatting", "analytical-thinking", "constraints-quality"],
    whyPowerful:
      "Gemini benefits from clear research boundaries, source separation, and explicit factual versus inferred output.",
    prompt:
      "Research this topic for a practical decision: [topic]. Prioritize recent and primary sources. Separate confirmed facts, source-backed trends, and your inferences. Return: executive summary, key evidence with dates, comparison table, unknowns, risks, and recommended next action. If using images, files, or web context, explain what evidence each item supports.",
  },
  {
    id: "power-prompt:cursor",
    tool: "Cursor",
    bestFor: "Repo-aware implementation, refactoring, debugging, and local product iteration.",
    modifiers: ["coding-debugging", "constraints-quality", "structure-formatting"],
    whyPowerful:
      "Cursor works best with explicit repo boundaries, test expectations, and verification commands.",
    prompt:
      "Work inside this repo only. Goal: [feature or bug]. First inspect the relevant files and summarize the current architecture. Then write or update the smallest useful test that proves the behavior. Implement the minimal scoped change, avoid unrelated refactors, and preserve existing patterns. After editing, run the targeted test, lint/type checks if relevant, and provide the changed files plus verification output.",
  },
  {
    id: "power-prompt:copilot",
    tool: "Copilot",
    bestFor: "Inline coding assistance, boilerplate, focused edits, and quick implementation hints.",
    modifiers: ["coding-debugging", "structure-formatting", "constraints-quality"],
    whyPowerful:
      "Copilot is most useful when the requested edit is narrow and the desired shape is spelled out near the code.",
    prompt:
      "In this file, implement [specific function/component] following the existing style. Inputs: [types]. Output: [expected result]. Constraints: keep the change small, handle edge cases, avoid new dependencies, and include concise comments only where the logic is non-obvious. Show the final code block and mention any assumptions.",
  },
  {
    id: "power-prompt:perplexity",
    tool: "Perplexity",
    bestFor: "Fast source-backed research, market scans, tool comparisons, and fact discovery.",
    modifiers: ["research-citation", "analytical-thinking", "structure-formatting"],
    whyPowerful:
      "Perplexity is best when the prompt requires source-backed answers, recent dates, and clear comparison criteria.",
    prompt:
      "Find the latest reliable information about [topic]. Use primary or highly credible sources where possible. Return a concise answer with source links, publication dates, what changed recently, conflicting claims, and a ranked recommendation. Do not bury uncertainty; call it out directly.",
  },
];

function includesQuery(values: string[], query = "") {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  return values.some((value) => value.toLowerCase().includes(normalized));
}

function collectSourceUrls(tool: string, signals: RawSignal[], tools: ToolGuidance[]) {
  const matchedSignal = signals.find((signal) =>
    `${signal.title} ${signal.content}`.toLowerCase().includes(tool.toLowerCase())
  );
  const matchedTool = tools.find((entry) => entry.name.toLowerCase().includes(tool.toLowerCase()));
  return [...new Set([...(matchedTool?.sourceUrls || []), ...(matchedSignal?.url ? [matchedSignal.url] : [])])];
}

export function createPromptPowerLibrary({
  signals = [],
  tools = [],
  digest,
}: {
  signals?: RawSignal[];
  tools?: ToolGuidance[];
  digest?: Pick<DailyDigest, "tools" | "promptLibrary">;
}): PromptPowerLibrary {
  if (digest?.promptLibrary) return digest.promptLibrary;

  const toolGuidance = digest?.tools || tools;
  return {
    toolPrompts: baseToolPrompts.map((prompt) => ({
      ...prompt,
      sourceUrls: collectSourceUrls(prompt.tool, signals, toolGuidance),
    })),
    modifierCategories,
  };
}

export function getToolPowerPrompt(library: PromptPowerLibrary, tool: string) {
  return library.toolPrompts.find((prompt) => prompt.tool.toLowerCase() === tool.toLowerCase());
}

export function filterPromptPowerLibrary(library: PromptPowerLibrary, filters: PromptLibraryFilters) {
  const query = filters.q || "";
  const tool = filters.tool && filters.tool !== "all" ? filters.tool : "";
  const category = filters.category && filters.category !== "all" ? filters.category : "";

  return {
    toolPrompts: library.toolPrompts.filter((prompt) => {
      const matchesQuery = includesQuery([prompt.tool, prompt.bestFor, prompt.prompt, prompt.whyPowerful], query);
      const matchesTool = !tool || prompt.tool.toLowerCase() === tool.toLowerCase();
      const matchesCategory = !category || prompt.modifiers.includes(category);
      return matchesQuery && matchesTool && matchesCategory;
    }),
    modifierCategories: library.modifierCategories.filter((modifier) => {
      const matchesQuery = includesQuery(
        [modifier.title, modifier.description, modifier.useWhen, modifier.example, ...modifier.keywords],
        query
      );
      const matchesCategory = !category || modifier.id === category;
      return matchesQuery && matchesCategory;
    }),
  };
}
