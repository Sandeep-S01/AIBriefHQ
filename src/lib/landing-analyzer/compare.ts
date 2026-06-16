import type { LandingCompetitorComparison, LandingCompetitorSet } from "./analyzer";

type CompareInput = {
  primaryContent: string;
  competitorUrl: string;
  competitorContent: string;
};

type Winner = LandingCompetitorComparison["headlineWinner"];

function normalize(value: string) {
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

function firstSentence(content: string) {
  const text = normalize(content);
  const sentence = text.match(/^(.{20,220}?[.!?])\s/)?.[1];
  return sentence || text.slice(0, 220);
}

function headlineScore(content: string) {
  let score = 0;
  if (hasAny(content, ["for ", "teams", "builders", "founders", "marketers", "product"])) score += 2;
  if (hasAny(content, ["today", "daily", "morning", "5-minute", "before"])) score += 2;
  if (hasAny(content, ["know", "turn", "save", "increase", "stop", "without", "exactly"])) score += 2;
  if (normalize(content).length > 120) score += 1;
  return score;
}

function ctaScore(content: string) {
  return countMatches(content, ["start", "get", "try", "read", "book", "analyze", "download", "join", "open"]);
}

function proofScore(content: string) {
  return countMatches(content, ["trusted", "source", "proof", "customers", "used by", "case study", "confidence", "github", "research"]);
}

function pickWinner(primaryScore: number, competitorScore: number): Winner {
  if (primaryScore > competitorScore) return "Your page";
  if (competitorScore > primaryScore) return "Competitor";
  return "Tie";
}

export function compareLandingPages({
  primaryContent,
  competitorUrl,
  competitorContent,
}: CompareInput): LandingCompetitorComparison {
  const primaryHeadline = headlineScore(primaryContent);
  const competitorHeadline = headlineScore(competitorContent);
  const primaryCta = ctaScore(primaryContent);
  const competitorCta = ctaScore(competitorContent);
  const primaryProof = proofScore(primaryContent);
  const competitorProof = proofScore(competitorContent);
  const proofWinner = pickWinner(primaryProof, competitorProof);
  const ctaWinner = pickWinner(primaryCta, competitorCta);
  const headlineWinner = pickWinner(primaryHeadline, competitorHeadline);
  const overallScore = competitorHeadline + competitorCta + competitorProof;

  return {
    competitorUrl,
    competitorOffer: firstSentence(competitorContent),
    overallScore,
    headlineWinner,
    ctaWinner,
    proofWinner,
    differentiatorGap:
      proofWinner === "Competitor"
        ? "Your page needs more visible proof near the first decision point."
        : "Your page should make its unique mechanism harder for the competitor to copy.",
    adapt:
      ctaWinner === "Competitor" || proofWinner === "Competitor"
        ? "Adapt the competitor's clearer conversion path: make the primary action specific, then place proof immediately beside it."
        : "Keep your stronger CTA/proof structure and adapt only any sharper wording the competitor uses.",
    avoid:
      "Do not copy the competitor's generic category language. Use the comparison to sharpen your own promise, proof, and next step.",
  };
}

export function compareMultipleLandingPages({
  primaryContent,
  competitors,
}: {
  primaryContent: string;
  competitors: Array<{ url: string; content: string }>;
}): LandingCompetitorSet {
  const comparisons = competitors
    .slice(0, 3)
    .map((competitor) =>
      compareLandingPages({
        primaryContent,
        competitorUrl: competitor.url,
        competitorContent: competitor.content,
      })
    )
    .sort((a, b) => b.overallScore - a.overallScore);

  const strongest = comparisons[0];
  const biggestGap = strongest
    ? `${strongest.competitorUrl} creates the biggest pressure around ${
        strongest.proofWinner === "Competitor"
          ? "proof"
          : strongest.ctaWinner === "Competitor"
            ? "CTA"
            : strongest.headlineWinner === "Competitor"
              ? "headline clarity"
              : "positioning"
      }.`
    : "No competitor comparison was available.";

  return {
    comparisons,
    strongestCompetitorUrl: strongest?.competitorUrl || "",
    biggestGap,
  };
}
