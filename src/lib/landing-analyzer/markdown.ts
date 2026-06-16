import type { LandingAnalysis } from "./analyzer";

function clean(value: string) {
  return value.replace(/\r?\n/g, " ").replace(/\s+/g, " ").trim();
}

function label(value: string) {
  return clean(value).replace(/\|/g, "\\|");
}

export function formatLandingAnalysisMarkdown(analysis: LandingAnalysis) {
  const competitorComparisons =
    analysis.competitorComparisons?.comparisons ||
    (analysis.competitorComparison ? [analysis.competitorComparison] : []);
  const lines = [
    "# Landing Page CRO Report",
    "",
    `**Offer:** ${label(analysis.detectedOffer)}`,
    `**Audience:** ${label(analysis.audience)}`,
    `**Conversion score:** ${analysis.conversionScore}/100`,
    `**Input source:** ${analysis.inputSource === "url" ? "URL extraction" : "Pasted copy"}`,
    `**Analysis mode:** ${analysis.analysisMode === "ai-enhanced" ? "AI enhanced" : "Rule-based"}`,
    `**Created:** ${new Date(analysis.createdAt).toISOString()}`,
  ];

  if (analysis.url) {
    lines.push(`**Source URL:** ${analysis.url}`);
  }

  if (analysis.screenshot) {
    lines.push(`**Screenshot:** ${analysis.screenshot.url}`);
  }

  lines.push(
    "",
    "## Roast",
    "",
    ...analysis.roast.map((item) => `- ${clean(item)}`),
    "",
    "## Conversion Blockers",
    "",
    ...analysis.blockers.map(
      (blocker) => `- **${label(blocker.area)} (${blocker.severity})**: ${clean(blocker.finding)}`
    ),
    "",
    "## Visual Findings",
    "",
    ...((analysis.visualFindings || []).length
      ? analysis.visualFindings.map(
          (finding) => `- **${label(finding.area)} (${finding.severity})**: ${clean(finding.finding)}`
        )
      : ["- No screenshot-based visual findings were captured for this report."]),
    "",
    "## Competitor Comparison",
    "",
    ...(competitorComparisons.length
      ? [
          ...(analysis.aiCompetitorInsights
            ? [
                "### AI Strategy",
                "",
                `**Strongest competitor:** ${analysis.aiCompetitorInsights.strongestCompetitor}`,
                `**Biggest positioning gap:** ${clean(analysis.aiCompetitorInsights.biggestPositioningGap)}`,
                `**Headline rewrite:** ${clean(analysis.aiCompetitorInsights.headlineRewrite)}`,
                `**CTA rewrite:** ${clean(analysis.aiCompetitorInsights.ctaRewrite)}`,
                `**Proof recommendation:** ${clean(analysis.aiCompetitorInsights.proofRecommendation)}`,
                "",
                "**Adapt:**",
                ...analysis.aiCompetitorInsights.adapt.map((item) => `- ${clean(item)}`),
                "",
                "**Avoid:**",
                ...analysis.aiCompetitorInsights.avoid.map((item) => `- ${clean(item)}`),
                "",
              ]
            : []),
          ...(analysis.competitorComparisons
            ? [
                `**Strongest competitor:** ${analysis.competitorComparisons.strongestCompetitorUrl}`,
                `**Biggest gap:** ${clean(analysis.competitorComparisons.biggestGap)}`,
                "",
              ]
            : []),
          ...competitorComparisons.flatMap((comparison, index) => [
            `### Competitor ${index + 1}`,
            "",
            `**Competitor URL:** ${comparison.competitorUrl}`,
            `**Competitor offer:** ${label(comparison.competitorOffer)}`,
            `**Overall score:** ${comparison.overallScore}`,
            `**Clearer headline:** ${comparison.headlineWinner}`,
            `**Stronger CTA:** ${comparison.ctaWinner}`,
            `**Stronger proof:** ${comparison.proofWinner}`,
            `**Differentiator gap:** ${clean(comparison.differentiatorGap)}`,
            `**Adapt:** ${clean(comparison.adapt)}`,
            `**Avoid:** ${clean(comparison.avoid)}`,
            "",
          ]),
        ]
      : ["- No competitor URL was included for this report."]),
    "",
    "## 10 CRO Recommendations",
    "",
    ...analysis.recommendations.flatMap((item, index) => [
      `${index + 1}. **${label(item.title)}**`,
      `   - Why: ${clean(item.why)}`,
      `   - Action: ${clean(item.action)}`,
    ])
  );

  return `${lines.join("\n")}\n`;
}
