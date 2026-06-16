import { NextResponse } from "next/server";
import { deleteLandingAnalysis, readLandingAnalysis } from "@/src/lib/landing-analyzer/store";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: RouteContext<"/api/landing/analyze/[id]">) {
  const { id } = await context.params;
  const analysis = await readLandingAnalysis(id);

  if (!analysis) {
    return NextResponse.json({ error: { message: "Report not found", status: 404 } }, { status: 404 });
  }

  return NextResponse.json({ analysis });
}

export async function DELETE(_request: Request, context: RouteContext<"/api/landing/analyze/[id]">) {
  const { id } = await context.params;
  const result = await deleteLandingAnalysis(id);

  if (!result.deleted) {
    return NextResponse.json({ error: { message: "Report not found", status: 404 } }, { status: 404 });
  }

  return NextResponse.json({ deleted: true });
}
