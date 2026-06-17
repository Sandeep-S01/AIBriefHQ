import { NextResponse } from "next/server";
import { recordCronRun } from "@/src/lib/ai-intelligence/cron-log";
import { runDailyUpdate } from "@/src/lib/ai-intelligence/pipeline";

function isAuthorized(request: Request) {
  const expectedToken = process.env.CRON_SECRET || process.env.UPDATE_API_TOKEN;

  if (!expectedToken) {
    return true;
  }

  const url = new URL(request.url);
  const queryToken = url.searchParams.get("secret");
  const bearerToken = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");

  return bearerToken === expectedToken || queryToken === expectedToken;
}

async function handleCron(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { error: { message: "Unauthorized", status: 401 } },
      { status: 401 }
    );
  }

  const startedAt = new Date().toISOString();

  try {
    const digest = await runDailyUpdate();
    const response = {
      ok: true,
      date: digest.date,
      generatedAt: digest.generatedAt,
      signalsReviewed: digest.metrics.find((metric) => metric.label === "Signals reviewed")?.value,
      trendsCreated: digest.trends.length,
      promptTipsCreated: digest.promptTips.length,
      toolsCreated: digest.tools.length,
      keywordsCreated: digest.keywords.length,
    };

    await recordCronRun({
      job: "daily-update",
      status: "success",
      startedAt,
      finishedAt: new Date().toISOString(),
      detail: response,
    });

    return NextResponse.json(response);
  } catch (error) {
    await recordCronRun({
      job: "daily-update",
      status: "failed",
      startedAt,
      finishedAt: new Date().toISOString(),
      detail: {
        message: error instanceof Error ? error.message : "Unknown daily update error",
      },
    });
    throw error;
  }
}

export async function GET(request: Request) {
  return handleCron(request);
}

export async function POST(request: Request) {
  return handleCron(request);
}
