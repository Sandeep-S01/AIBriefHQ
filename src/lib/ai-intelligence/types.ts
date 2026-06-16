export type TrendStatus = "Rising" | "New today" | "Still trending" | "Declining";

export type SourceHealth = "Active" | "Needs API" | "Skipped" | "Failed";

export type SourceType = "github" | "rss" | "reddit" | "docs";

export interface SourceConfig {
  id: string;
  name: string;
  type: SourceType;
  label: string;
  url?: string;
  query?: string;
  enabled: boolean;
  limit: number;
}

export interface RawSignal {
  id: string;
  sourceId: string;
  sourceName: string;
  sourceType: SourceType;
  title: string;
  url: string;
  content: string;
  author?: string;
  publishedAt?: string;
  rawScore: number;
}

export interface TrendItem {
  id: string;
  title: string;
  status: TrendStatus;
  score: number;
  confidence: "High" | "Medium" | "Low";
  source: string;
  sourceUrls: string[];
  summary: string;
}

export interface PromptTip {
  id: string;
  title: string;
  tool: string;
  pattern: string;
  example: string;
  sourceUrls: string[];
}

export interface ToolGuidance {
  id: string;
  name: string;
  bestFor: string;
  useWhen: string;
  caution: string;
  sourceUrls: string[];
}

export interface KeywordEntry {
  id: string;
  keyword: string;
  meaning: string;
  sourceUrls: string[];
}

export interface PromptModifierCategory {
  id: string;
  title: string;
  description: string;
  keywords: string[];
  useWhen: string;
  example: string;
}

export interface ToolPowerPrompt {
  id: string;
  tool: string;
  bestFor: string;
  prompt: string;
  whyPowerful: string;
  modifiers: string[];
  sourceUrls: string[];
}

export interface PromptPowerLibrary {
  toolPrompts: ToolPowerPrompt[];
  modifierCategories: PromptModifierCategory[];
}

export interface SourceCoverage {
  id: string;
  name: string;
  type: string;
  coverage: string;
  health: SourceHealth;
}

export interface DailyMetric {
  label: string;
  value: string;
  change: string;
  tone: "up" | "down" | "neutral";
}

export interface DailyDigest {
  date: string;
  generatedAt: string;
  metrics: DailyMetric[];
  trends: TrendItem[];
  promptTips: PromptTip[];
  tools: ToolGuidance[];
  keywords: KeywordEntry[];
  promptLibrary?: PromptPowerLibrary;
  sources: SourceCoverage[];
}

export interface SummarizedDigestParts {
  trends?: TrendItem[];
  promptTips?: PromptTip[];
  tools?: ToolGuidance[];
  keywords?: KeywordEntry[];
}
