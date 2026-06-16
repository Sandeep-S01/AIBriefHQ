import { readFile } from "node:fs/promises";
import { notFound } from "next/navigation";
import { readLandingAnalysis } from "@/src/lib/landing-analyzer/store";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: RouteContext<"/api/landing/analyze/[id]/screenshot">) {
  const { id } = await context.params;
  const analysis = await readLandingAnalysis(id);

  if (!analysis?.screenshot?.path) {
    notFound();
  }

  try {
    const image = await readFile(analysis.screenshot.path);
    return new Response(image, {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    notFound();
  }
}
