import { NextResponse } from "next/server";
import { getLatestCronRun } from "@/src/lib/ai-intelligence/cron-log";

export const dynamic = "force-dynamic";

export async function GET() {
  const dailyUpdate = await getLatestCronRun("daily-update");
  const manualUpdate = await getLatestCronRun("manual-update");

  return NextResponse.json({
    dailyUpdate,
    manualUpdate,
  });
}
