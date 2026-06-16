import { NextResponse } from "next/server";
import { readDailyDigest } from "@/src/lib/ai-intelligence/store";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const date = url.searchParams.get("date") || new Date().toISOString().slice(0, 10);
  const digest = await readDailyDigest(date);

  return NextResponse.json(digest);
}
