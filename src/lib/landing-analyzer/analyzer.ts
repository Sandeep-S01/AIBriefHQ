export type LandingAnalysisInput = {
  url?: string;
  content: string;
  inputSource?: "pasted" | "url";
};

export type LandingBlocker = {
  area: string;
  severity: "High" | "Medium" | "Low";
  finding: string;
};

export type LandingRecommendation = {
  title: string;
  why: string;
  action: string;
};

export type LandingVisualFinding = {
  area: string;
  severity: "High" | "Medium" | "Low";
  finding: string;
};

export type LandingScreenshot = {
  path: string;
  url: string;
  width: number;
  height: number;
  capturedAt: string;
};

export type LandingCompetitorComparison = {
  competitorUrl: string;
  competitorOffer: string;
  overallScore: number;
  headlineWinner: "Your page" | "Competitor" | "Tie";
  ctaWinner: "Your page" | "Competitor" | "Tie";
  proofWinner: "Your page" | "Competitor" | "Tie";
  differentiatorGap: string;
  adapt: string;
  avoid: string;
};

export type LandingCompetitorSet = {
  comparisons: LandingCompetitorComparison[];
  strongestCompetitorUrl: string;
  biggestGap: string;
};

export type LandingAiCompetitorInsights = {
  strongestCompetitor: string;
  biggestPositioningGap: string;
  headlineRewrite: string;
  ctaRewrite: string;
  proofRecommendation: string;
  adapt: string[];
  avoid: string[];
};

export type LandingAnalysis = {
  id: string;
  status: "completed";
  url?: string;
  inputSource: "pasted" | "url";
  analysisMode: "rule-based" | "ai-enhanced";
  createdAt: string;
  detectedOffer: string;
  audience: string;
  conversionScore: number;
  roast: string[];
  blockers: LandingBlocker[];
  visualFindings: LandingVisualFinding[];
  screenshot?: LandingScreenshot;
  competitorComparison?: LandingCompetitorComparison;
  competitorComparisons?: LandingCompetitorSet;
  aiCompetitorInsights?: LandingAiCompetitorInsights;
  recommendations: LandingRecommendation[];
};

const MIN_CONTENT_LENGTH = 80;

function normalizeText(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function hasAny(content: string, terms: string[]) {
  const lower = content.toLowerCase();
  return terms.some((term) => lower.includes(term));
}

function countMatches(content: string, terms: string[]) {
  const lower = content.toLowerCase();
  return terms.filter((term) => lower.includes(term)).length;
}

function firstMeaningfulLine(content: string) {
  const lines = content
    .split(/\r?\n/)
    .map((line) => normalizeText(line))
    .filter((line) => line.length > 3);

  return lines[0] || "Landing page offer";
}

function detectAudience(content: string) {
  if (hasAny(content, ["founder", "cmo", "marketer", "marketing"])) {
    return "founders and marketing teams";
  }

  if (hasAny(content, ["developer", "builder", "engineer", "product"])) {
    return "builders and product teams";
  }

  if (hasAny(content, ["ai", "prompt", "tools", "trends"])) {
    return "AI-curious operators";
  }

  return "general website visitors";
}

function buildBlockers(content: string): LandingBlocker[] {
  const blockers: LandingBlocker[] = [];

  if (!hasAny(content, ["for ", "helps", "without", "so you can", "turns", "into"])) {
    blockers.push({
      area: "Offer clarity",
      severity: "High",
      finding: "The page names the topic, but it does not make the promise concrete enough.",
    });
  }

  if (!hasAny(content, ["start", "try", "get", "book", "analyze", "read", "join"])) {
    blockers.push({
      area: "Action path",
      severity: "High",
      finding: "There is no obvious next action for a visitor who is interested.",
    });
  }

  if (!hasAny(content, ["proof", "source", "customer", "trusted", "case study", "used by", "confidence"])) {
    blockers.push({
      area: "Trust",
      severity: "Medium",
      finding: "The page asks for attention before showing enough evidence.",
    });
  }

  if (!hasAny(content, ["today", "daily", "morning", "latest", "new"])) {
    blockers.push({
      area: "Urgency",
      severity: "Low",
      finding: "The page does not give visitors a strong reason to care right now.",
    });
  }

  if (!hasAny(content, ["pain", "waste", "noise", "manual", "miss", "scattered", "chasing"])) {
    blockers.push({
      area: "Problem tension",
      severity: "Medium",
      finding: "The problem is too polite, so the solution feels optional.",
    });
  }

  return blockers.length
    ? blockers
    : [
        {
          area: "Differentiation",
          severity: "Low",
          finding: "The page has the basics, but it can still make the unique reason to believe sharper.",
        },
      ];
}

function calculateScore(content: string, blockers: LandingBlocker[]) {
  const signalScore =
    countMatches(content, ["for ", "without", "source", "proof", "daily", "today", "analyze", "get", "compare"]) * 5;
  const penalty = blockers.reduce((total, blocker) => {
    if (blocker.severity === "High") return total + 18;
    if (blocker.severity === "Medium") return total + 10;
    return total + 5;
  }, 0);

  return Math.max(22, Math.min(92, 72 + signalScore - penalty));
}

function buildRoast(detectedOffer: string, audience: string, blockers: LandingBlocker[]) {
  const mainBlocker = blockers[0];

  return [
    `Your page walks in saying "${detectedOffer}" and then immediately starts acting shy about the actual payoff.`,
    `The audience appears to be ${audience}, but the copy does not yet talk like it knows what they are tired of doing every week.`,
    `${mainBlocker.area} is doing the most damage here. ${mainBlocker.finding}`,
    "Right now the page feels more like a product note than a conversion page. Useful, but not yet persuasive.",
    "The fix is not louder design. The fix is a sharper promise, a visible workflow, and proof that the visitor will save time or make a better decision.",
  ];
}

function buildRecommendations(detectedOffer: string, audience: string, blockers: LandingBlocker[]): LandingRecommendation[] {
  const blockerAreas = new Set(blockers.map((blocker) => blocker.area));

  return [
    {
      title: "Rewrite the headline around the finished outcome",
      why: `The current offer reads like "${detectedOffer}", which names the category more than the result.`,
      action: `Use: "Know which AI updates matter today, what to try, and what to ignore." Keep the product name nearby, but let the headline sell the job.`,
    },
    {
      title: "Add a before-and-after strip above the fold",
      why: `For ${audience}, the pain is not lack of AI news. It is deciding what is useful.`,
      action: `Show three columns: "Raw signal", "AIBriefHQ filter", "Action you can take". Use one real trend, one prompt tip, and one tool recommendation.`,
    },
    {
      title: "Make the CTA specific to the morning workflow",
      why: blockerAreas.has("Action path")
        ? "The page needs a clearer next action."
        : "The CTA can still work harder by matching the product habit.",
      action: `Replace generic button copy with "Open today's 5-minute brief" and send it to /brief. Add a secondary "Analyze my landing page" CTA to /analyze.`,
    },
    {
      title: "Turn source coverage into a trust receipt",
      why: blockerAreas.has("Trust")
        ? "The page does not yet prove why visitors should trust the summary."
        : "Trust is already present, but it can be made more tangible.",
      action: `Show compact proof chips: "GitHub repos", "official changelogs", "research feeds", "curated RSS", plus a note that every card keeps source links.`,
    },
    {
      title: "Show one uncomfortable problem sentence",
      why: blockerAreas.has("Problem tension")
        ? "The pain is not sharp enough yet."
        : "A sharper pain sentence will make the product feel less optional.",
      action: `Add: "If your AI workflow depends on random posts, you are not learning faster. You are just refreshing better."`,
    },
    {
      title: "Add a mini sample recommendation card",
      why: "Visitors need to see the quality of thinking before they click into the app.",
      action: `Create a sample card with title, why it matters, best user, suggested prompt, source count, and confidence score.`,
    },
    {
      title: "Separate news, prompts, and tools as three buying reasons",
      why: "You want all three scopes, so the page should make each value path explicit.",
      action: `Use three tight sections: "Understand the market", "Improve your prompts", "Choose the right AI tool". Each gets one concrete example.`,
    },
    {
      title: "Use declining trends as a differentiation hook",
      why: "Most trend pages only say what is hot. A useful operator also needs to know what to stop caring about.",
      action: `Add a "Dropped from yesterday" row to the preview so the product feels editorial, not just aggregative.`,
    },
    {
      title: "Add a credibility rule instead of a vague promise",
      why: "Specific editorial rules create trust faster than broad claims.",
      action: `Add: "No single-source trend is promoted without a review flag." That makes the system feel careful and professional.`,
    },
    {
      title: "End with a low-friction habit CTA",
      why: "This product is a daily habit, not a one-time curiosity.",
      action: `Final CTA: "Make this your 8:00 AM AI check." Button: "Read today's brief". Supporting text: "Five minutes, source-backed, no feed scrolling."`,
    },
  ];
}

export function analyzeLandingPage(input: LandingAnalysisInput): LandingAnalysis {
  const content = normalizeText(input.content);

  if (content.length < MIN_CONTENT_LENGTH) {
    throw new Error(`Landing page content must be at least ${MIN_CONTENT_LENGTH} characters.`);
  }

  const blockers = buildBlockers(content);
  const detectedOffer = firstMeaningfulLine(input.content);
  const audience = detectAudience(content);

  return {
    id: crypto.randomUUID(),
    status: "completed",
    url: input.url,
    inputSource: input.inputSource || "pasted",
    analysisMode: "rule-based",
    createdAt: new Date().toISOString(),
    detectedOffer,
    audience,
    conversionScore: calculateScore(content, blockers),
    roast: buildRoast(detectedOffer, audience, blockers),
    blockers,
    visualFindings: [],
    recommendations: buildRecommendations(detectedOffer, audience, blockers),
  };
}
