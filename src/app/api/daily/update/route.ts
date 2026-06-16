import { NextResponse } from "next/server";
import { runDailyUpdate } from "@/src/lib/ai-intelligence/pipeline";

export async function POST(request: Request) {
  const expectedToken = process.env.UPDATE_API_TOKEN;

  if (expectedToken) {
    const providedToken = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
    if (providedToken !== expectedToken) {
      return NextResponse.json(
        { error: { message: "Unauthorized", status: 401 } },
        { status: 401 }
      );
    }
  }

  const digest = await runDailyUpdate();
  return NextResponse.json({
    date: digest.date,
    generatedAt: digest.generatedAt,
    signalsReviewed: digest.metrics.find((metric) => metric.label === "Signals reviewed")?.value,
    trendsCreated: digest.trends.length,
    promptTipsCreated: digest.promptTips.length,
    toolsCreated: digest.tools.length,
    keywordsCreated: digest.keywords.length,
  });
}
