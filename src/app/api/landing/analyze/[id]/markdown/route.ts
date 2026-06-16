import { notFound } from "next/navigation";
import { formatLandingAnalysisMarkdown } from "@/src/lib/landing-analyzer/markdown";
import { readLandingAnalysis } from "@/src/lib/landing-analyzer/store";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: RouteContext<"/api/landing/analyze/[id]/markdown">) {
  const { id } = await context.params;
  const analysis = await readLandingAnalysis(id);

  if (!analysis) {
    notFound();
  }

  return new Response(formatLandingAnalysisMarkdown(analysis), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="landing-cro-report-${analysis.id}.md"`,
    },
  });
}
