import type { DailyDigest, KeywordEntry, ToolGuidance, TrendItem } from "./types";

export interface DigestFilters {
  q?: string;
  status?: string;
  source?: string;
}

function includesQuery(values: string[], query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  return values.some((value) => value.toLowerCase().includes(normalized));
}

export function filterTrends(trends: TrendItem[], filters: DigestFilters) {
  return trends.filter((trend) => {
    const matchesQuery = includesQuery([trend.title, trend.summary, trend.source], filters.q || "");
    const matchesStatus = !filters.status || filters.status === "all" || trend.status === filters.status;
    const matchesSource =
      !filters.source ||
      filters.source === "all" ||
      trend.source.toLowerCase().includes(filters.source.toLowerCase());

    return matchesQuery && matchesStatus && matchesSource;
  });
}

export function filterTools(tools: ToolGuidance[], query = "") {
  return tools.filter((tool) =>
    includesQuery([tool.name, tool.bestFor, tool.useWhen, tool.caution], query)
  );
}

export function filterKeywords(keywords: KeywordEntry[], query = "") {
  return keywords.filter((entry) => includesQuery([entry.keyword, entry.meaning], query));
}

export function findDigestItem(digest: DailyDigest, id: string) {
  const decodedId = decodeURIComponent(id);
  return {
    trend: digest.trends.find((item) => item.id === decodedId),
    prompt: digest.promptTips.find((item) => item.id === decodedId),
    tool: digest.tools.find((item) => item.id === decodedId),
    keyword: digest.keywords.find((item) => item.id === decodedId),
  };
}
