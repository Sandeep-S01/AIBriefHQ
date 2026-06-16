import { mkdir } from "node:fs/promises";
import path from "node:path";
import type { LandingScreenshot, LandingVisualFinding } from "./analyzer";

type VisualEnv = {
  ENABLE_SCREENSHOT_ANALYSIS?: string;
  [key: string]: string | undefined;
};

type ScreenshotCaptureInput = {
  id: string;
  url: string;
};

export function shouldCaptureScreenshot({
  env,
  inputSource,
  url,
}: {
  env: VisualEnv;
  inputSource: "pasted" | "url";
  url?: string;
}) {
  return env.ENABLE_SCREENSHOT_ANALYSIS === "true" && inputSource === "url" && Boolean(url);
}

function hasAny(content: string, terms: string[]) {
  const lower = content.toLowerCase();
  return terms.some((term) => lower.includes(term));
}

export function buildVisualFindings({
  content,
  screenshotPath,
  screenshotUrl,
}: {
  content: string;
  screenshotPath: string;
  screenshotUrl: string;
}): LandingVisualFinding[] {
  const findings: LandingVisualFinding[] = [
    {
      area: "Above-the-fold clarity",
      severity: hasAny(content, ["for ", "helps", "turns", "into", "without"]) ? "Low" : "Medium",
      finding: "Check whether the first viewport states the audience, the outcome, and the reason to keep reading without relying on lower-page context.",
    },
    {
      area: "CTA visibility",
      severity: hasAny(content, ["start", "get", "try", "analyze", "book", "read", "download"]) ? "Low" : "High",
      finding: "The primary CTA should be visible in the first viewport and use action copy tied to the visitor's next step.",
    },
    {
      area: "Visual hierarchy",
      severity: "Medium",
      finding: "Use the screenshot to confirm the headline, supporting proof, and CTA read in that order before secondary cards or navigation compete for attention.",
    },
    {
      area: "Trust visibility",
      severity: hasAny(content, ["source", "trusted", "proof", "customer", "case study", "used by", "confidence"]) ? "Low" : "Medium",
      finding: "Proof should appear near the first decision point, not only after the visitor has already decided whether to trust the page.",
    },
  ];

  if (screenshotPath && screenshotUrl) {
    findings.push({
      area: "Screenshot captured",
      severity: "Low",
      finding: `A screenshot was saved for report review at ${screenshotUrl}.`,
    });
  }

  return findings;
}

export async function captureLandingScreenshot({ id, url }: ScreenshotCaptureInput): Promise<LandingScreenshot> {
  const { chromium } = await import("playwright");
  const screenshotDir = path.join(process.cwd(), "data", "landing-analyses", "screenshots");
  await mkdir(screenshotDir, { recursive: true });

  const filePath = path.join(screenshotDir, `${id}.png`);
  const browser = await chromium.launch({ headless: true });

  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1100 }, deviceScaleFactor: 1 });
    await page.goto(url, { waitUntil: "networkidle", timeout: 20_000 });
    await page.screenshot({ path: filePath, fullPage: false });

    return {
      path: filePath,
      url: `/api/landing/analyze/${id}/screenshot`,
      width: 1440,
      height: 1100,
      capturedAt: new Date().toISOString(),
    };
  } finally {
    await browser.close();
  }
}
