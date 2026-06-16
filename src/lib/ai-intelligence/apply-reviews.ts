import type { DailyDigest } from "./types";
import { getReviewDecisions } from "./review-store";

export async function readReviewAwareDigest(digest: DailyDigest): Promise<DailyDigest> {
  const decisions = await getReviewDecisions();

  return {
    ...digest,
    trends: digest.trends.map((trend) => {
      const decision = decisions[trend.id];
      return {
        ...trend,
        title: decision?.titleOverride || trend.title,
        summary: decision?.descriptionOverride || trend.summary,
      };
    }),
    promptTips: digest.promptTips.map((tip) => {
      const decision = decisions[tip.id];
      return {
        ...tip,
        title: decision?.titleOverride || tip.title,
        pattern: decision?.descriptionOverride || tip.pattern,
      };
    }),
    tools: digest.tools.map((tool) => {
      const decision = decisions[tool.id];
      return {
        ...tool,
        name: decision?.titleOverride || tool.name,
        bestFor: decision?.descriptionOverride || tool.bestFor,
      };
    }),
    keywords: digest.keywords.map((keyword) => {
      const decision = decisions[keyword.id];
      return {
        ...keyword,
        keyword: decision?.titleOverride || keyword.keyword,
        meaning: decision?.descriptionOverride || keyword.meaning,
      };
    }),
  };
}
