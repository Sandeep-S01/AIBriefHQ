import { notFound } from "next/navigation";
import DetailShell from "@/src/components/DetailShell";
import { readReviewAwareDigest } from "@/src/lib/ai-intelligence/apply-reviews";
import { findDigestItem } from "@/src/lib/ai-intelligence/query";
import { getReviewStatus } from "@/src/lib/ai-intelligence/review-store";
import { readDailyDigest } from "@/src/lib/ai-intelligence/store";

export const dynamic = "force-dynamic";

export default async function ToolDetailPage(props: PageProps<"/tools/[id]">) {
  const { id } = await props.params;
  const digest = await readReviewAwareDigest(await readDailyDigest());
  const { tool } = findDigestItem(digest, id);

  if (!tool) notFound();

  const reviewStatus = await getReviewStatus(tool.id);

  return (
    <DetailShell
      eyebrow={`Tool guidance / ${reviewStatus}`}
      title={tool.name}
      description={tool.bestFor}
      sourceUrls={tool.sourceUrls}
    >
      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-xl font-semibold tracking-tight text-slate-950">Use when</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">{tool.useWhen}</p>
      </section>

      <section className="rounded-lg border border-amber-200 bg-amber-50 p-4">
        <h2 className="text-xl font-semibold tracking-tight text-amber-950">Caution</h2>
        <p className="mt-3 text-sm leading-6 text-amber-900">{tool.caution}</p>
      </section>
    </DetailShell>
  );
}
