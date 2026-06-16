import { NextResponse } from "next/server";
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

  const digest = await runDailyUpdate();

  return NextResponse.json({
    ok: true,
    date: digest.date,
    generatedAt: digest.generatedAt,
    signalsReviewed: digest.metrics.find((metric) => metric.label === "Signals reviewed")?.value,
    trendsCreated: digest.trends.length,
    promptTipsCreated: digest.promptTips.length,
    toolsCreated: digest.tools.length,
    keywordsCreated: digest.keywords.length,
  });
}

export async function GET(request: Request) {
  return handleCron(request);
}

export async function POST(request: Request) {
  return handleCron(request);
}
