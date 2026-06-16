import { notFound } from "next/navigation";
import DetailShell from "@/src/components/DetailShell";
import { readReviewAwareDigest } from "@/src/lib/ai-intelligence/apply-reviews";
import { findDigestItem } from "@/src/lib/ai-intelligence/query";
import { getReviewStatus } from "@/src/lib/ai-intelligence/review-store";
import { readDailyDigest } from "@/src/lib/ai-intelligence/store";

export const dynamic = "force-dynamic";

export default async function KeywordDetailPage(props: PageProps<"/keywords/[id]">) {
  const { id } = await props.params;
  const digest = await readReviewAwareDigest(await readDailyDigest());
  const { keyword } = findDigestItem(digest, id);

  if (!keyword) notFound();

  const reviewStatus = await getReviewStatus(keyword.id);

  return (
    <DetailShell
      eyebrow={`Keyword / ${reviewStatus}`}
      title={keyword.keyword}
      description={keyword.meaning}
      sourceUrls={keyword.sourceUrls}
    >
      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-xl font-semibold tracking-tight text-slate-950">Why it matters</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Use this keyword to search source material, group related trends, and build prompt or tool
          guidance around a concrete concept instead of a vague AI topic.
        </p>
      </section>
    </DetailShell>
  );
}
