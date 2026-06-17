import { NextResponse } from "next/server";
import { createAiCompetitorInsights } from "@/src/lib/landing-analyzer/ai-competitor";
import { createLandingAnalysis } from "@/src/lib/landing-analyzer/ai-roast";
import { compareLandingPages, compareMultipleLandingPages } from "@/src/lib/landing-analyzer/compare";
import { fetchLandingPageText, validateLandingPageUrl } from "@/src/lib/landing-analyzer/extractor";
import { saveLandingAnalysis } from "@/src/lib/landing-analyzer/store";
import { buildVisualFindings, captureLandingScreenshot, shouldCaptureScreenshot } from "@/src/lib/landing-analyzer/visual";
import { recordTelemetryEvent } from "@/src/lib/telemetry/events";

function hasEnoughPastedContent(content: string) {
  return content.replace(/\s+/g, " ").trim().length >= 80;
}

function readCompetitorUrls(body: Record<string, unknown>) {
  const urls = Array.isArray(body.competitorUrls)
    ? body.competitorUrls.filter((item): item is string => typeof item === "string" && Boolean(item.trim()))
    : [];
  const legacyUrl =
    typeof body.competitorUrl === "string" && body.competitorUrl.trim() ? body.competitorUrl.trim() : undefined;

  return [...urls.map((item) => item.trim()), ...(legacyUrl ? [legacyUrl] : [])]
    .filter((item, index, all) => all.indexOf(item) === index)
    .slice(0, 3);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const content = typeof body.content === "string" ? body.content : "";
    const url = typeof body.url === "string" && body.url.trim() ? body.url.trim() : undefined;
    const competitorUrls = readCompetitorUrls(body);
    let analysisContent = content;
    let inputSource: "pasted" | "url" = "pasted";

    if (!hasEnoughPastedContent(content) && url) {
      analysisContent = await fetchLandingPageText(validateLandingPageUrl(url));
      inputSource = "url";
    }

    const competitors = await Promise.all(
      competitorUrls.map(async (competitorUrl) => ({
        url: competitorUrl,
        content: await fetchLandingPageText(validateLandingPageUrl(competitorUrl)),
      }))
    );

    const analysis = await createLandingAnalysis({
      content: analysisContent,
      url,
      inputSource,
    });

    if (shouldCaptureScreenshot({ env: process.env, inputSource, url })) {
      try {
        const screenshot = await captureLandingScreenshot({ id: analysis.id, url: url as string });
        analysis.screenshot = screenshot;
        analysis.visualFindings = buildVisualFindings({
          content: analysisContent,
          screenshotPath: screenshot.path,
          screenshotUrl: screenshot.url,
        });
      } catch (error) {
        analysis.visualFindings = [
          {
            area: "Screenshot capture",
            severity: "Medium",
            finding:
              error instanceof Error
                ? `Screenshot capture failed: ${error.message}`
                : "Screenshot capture failed before visual analysis could run.",
          },
        ];
      }
    }

    if (competitors.length === 1) {
      analysis.competitorComparison = compareLandingPages({
        primaryContent: analysisContent,
        competitorUrl: competitors[0].url,
        competitorContent: competitors[0].content,
      });
      analysis.competitorComparisons = {
        comparisons: [analysis.competitorComparison],
        strongestCompetitorUrl: analysis.competitorComparison.competitorUrl,
        biggestGap: analysis.competitorComparison.differentiatorGap,
      };
    } else if (competitors.length > 1) {
      analysis.competitorComparisons = compareMultipleLandingPages({
        primaryContent: analysisContent,
        competitors,
      });
      analysis.competitorComparison = analysis.competitorComparisons.comparisons[0];
    }

    if (analysis.competitorComparisons) {
      const aiCompetitorInsights = await createAiCompetitorInsights({
        primaryContent: analysisContent,
        competitorSet: analysis.competitorComparisons,
      });

      if (aiCompetitorInsights) {
        analysis.aiCompetitorInsights = aiCompetitorInsights;
      }
    }

    await saveLandingAnalysis(analysis);
    await recordTelemetryEvent({
      name: "landing_analysis_created",
      route: "/api/landing/analyze",
      properties: {
        reportId: analysis.id,
        inputSource,
        mode: analysis.analysisMode,
        competitorCount: competitors.length,
        hasScreenshot: Boolean(analysis.screenshot),
      },
    });
    return NextResponse.json({ analysis });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to analyze this landing page.";
    return NextResponse.json({ error: { message, status: 400 } }, { status: 400 });
  }
}
