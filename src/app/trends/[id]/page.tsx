import { notFound } from "next/navigation";
import DetailShell from "@/src/components/DetailShell";
import { readReviewAwareDigest } from "@/src/lib/ai-intelligence/apply-reviews";
import { findDigestItem } from "@/src/lib/ai-intelligence/query";
import { readDailyDigest } from "@/src/lib/ai-intelligence/store";
import { getReviewStatus } from "@/src/lib/ai-intelligence/review-store";

export const dynamic = "force-dynamic";

export default async function TrendDetailPage(props: PageProps<"/trends/[id]">) {
  const { id } = await props.params;
  const digest = await readReviewAwareDigest(await readDailyDigest());
  const { trend } = findDigestItem(digest, id);

  if (!trend) notFound();

  const reviewStatus = await getReviewStatus(trend.id);

  return (
    <DetailShell
      eyebrow={`Trend / ${trend.status} / ${trend.confidence} confidence`}
      title={trend.title}
      description={trend.summary}
      sourceUrls={trend.sourceUrls}
    >
      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-xl font-semibold tracking-tight text-slate-950">Signal assessment</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-4">
          <div>
            <dt className="text-sm text-slate-500">Score</dt>
            <dd className="mt-1 text-2xl font-semibold text-slate-950">{trend.score}</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Status</dt>
            <dd className="mt-1 text-sm font-medium text-slate-950">{trend.status}</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Source</dt>
            <dd className="mt-1 text-sm font-medium text-slate-950">{trend.source}</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Review</dt>
            <dd className="mt-1 text-sm font-medium capitalize text-slate-950">{reviewStatus}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-xl font-semibold tracking-tight text-slate-950">How to use this</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Treat this trend as an input for prompt experiments, tool selection, and product planning.
          Validate the source first, then decide whether the signal is actionable for your workflow.
        </p>
      </section>
    </DetailShell>
  );
}
