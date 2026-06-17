import { NextResponse } from "next/server";
import { recordCronRun } from "@/src/lib/ai-intelligence/cron-log";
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

  const startedAt = new Date().toISOString();

  try {
    const digest = await runDailyUpdate();
    const response = {
      date: digest.date,
      generatedAt: digest.generatedAt,
      signalsReviewed: digest.metrics.find((metric) => metric.label === "Signals reviewed")?.value,
      trendsCreated: digest.trends.length,
      promptTipsCreated: digest.promptTips.length,
      toolsCreated: digest.tools.length,
      keywordsCreated: digest.keywords.length,
    };

    await recordCronRun({
      job: "manual-update",
      status: "success",
      startedAt,
      finishedAt: new Date().toISOString(),
      detail: response,
    });

    return NextResponse.json(response);
  } catch (error) {
    await recordCronRun({
      job: "manual-update",
      status: "failed",
      startedAt,
      finishedAt: new Date().toISOString(),
      detail: {
        message: error instanceof Error ? error.message : "Unknown manual update error",
      },
    });
    throw error;
  }
}
