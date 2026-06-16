import type { LandingAnalysis } from "./analyzer";

export type LandingHistoryFilters = {
  q?: string;
  mode?: "all" | "rule-based" | "ai-enhanced";
  score?: "all" | "strong" | "needs-work" | "critical";
  competitors?: "all" | "yes" | "no";
  screenshot?: "all" | "yes" | "no";
};

function hasCompetitorData(analysis: LandingAnalysis) {
  return Boolean(analysis.competitorComparisons || analysis.competitorComparison);
}

function matchesScore(score: number, filter?: LandingHistoryFilters["score"]) {
  if (!filter || filter === "all") return true;
  if (filter === "strong") return score >= 75;
  if (filter === "needs-work") return score >= 50 && score < 75;
  return score < 50;
}

function matchesBoolean(value: boolean, filter?: "all" | "yes" | "no") {
  if (!filter || filter === "all") return true;
  return filter === "yes" ? value : !value;
}

export function filterLandingAnalysisHistory(analyses: LandingAnalysis[], filters: LandingHistoryFilters) {
  const query = filters.q?.trim().toLowerCase();

  return analyses.filter((analysis) => {
    const searchable = [analysis.detectedOffer, analysis.audience, analysis.url, analysis.id]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    if (query && !searchable.includes(query)) return false;
    if (filters.mode && filters.mode !== "all" && analysis.analysisMode !== filters.mode) return false;
    if (!matchesScore(analysis.conversionScore, filters.score)) return false;
    if (!matchesBoolean(hasCompetitorData(analysis), filters.competitors)) return false;
    if (!matchesBoolean(Boolean(analysis.screenshot), filters.screenshot)) return false;

    return true;
  });
}

export function summarizeLandingAnalysisHistory(analyses: LandingAnalysis[]) {
  const total = analyses.length;
  const scoreTotal = analyses.reduce((sum, analysis) => sum + analysis.conversionScore, 0);

  return {
    total,
    averageScore: total ? Math.round(scoreTotal / total) : 0,
    withCompetitors: analyses.filter(hasCompetitorData).length,
    withScreenshots: analyses.filter((analysis) => analysis.screenshot).length,
  };
}
