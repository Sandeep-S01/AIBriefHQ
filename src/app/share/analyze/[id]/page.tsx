import { ExternalLink, Eye, ShieldAlert } from "lucide-react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { readLandingAnalysis } from "@/src/lib/landing-analyzer/store";

export const dynamic = "force-dynamic";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default async function SharedAnalyzeReportPage(props: PageProps<"/share/analyze/[id]">) {
  const { id } = await props.params;
  const analysis = await readLandingAnalysis(id);

  if (!analysis) {
    notFound();
  }

  const visualFindings = analysis.visualFindings || [];
  const competitorComparisons =
    analysis.competitorComparisons?.comparisons ||
    (analysis.competitorComparison ? [analysis.competitorComparison] : []);

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-slate-500">Shared CRO report</p>
          <h1 className="mt-2 text-[34px] font-semibold tracking-tight text-slate-950">{analysis.detectedOffer}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
            Created {formatDate(analysis.createdAt)} for {analysis.audience}. This is a read-only shared report.
          </p>
          {analysis.url ? (
            <a
              href={analysis.url}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[#1d4ed8] hover:text-[#173ea7]"
            >
              Open analyzed page
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <section className="grid gap-3 md:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Score</p>
            <p className="mt-2 text-3xl font-semibold text-slate-950">{analysis.conversionScore}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Blockers</p>
            <p className="mt-2 text-3xl font-semibold text-slate-950">{analysis.blockers.length}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Recommendations</p>
            <p className="mt-2 text-3xl font-semibold text-slate-950">{analysis.recommendations.length}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Competitors</p>
            <p className="mt-2 text-3xl font-semibold text-slate-950">{competitorComparisons.length}</p>
          </div>
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-6">
            {analysis.screenshot ? (
              <section className="rounded-lg border border-slate-200 bg-white">
                <div className="border-b border-slate-200 p-4">
                  <h2 className="text-base font-semibold text-slate-950">Screenshot</h2>
                </div>
                <div className="p-4">
                  <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                    <Image
                      src={analysis.screenshot.url}
                      alt={`Screenshot for ${analysis.detectedOffer}`}
                      width={analysis.screenshot.width}
                      height={analysis.screenshot.height}
                      className="h-auto w-full"
                      unoptimized
                    />
                  </div>
                </div>
              </section>
            ) : null}

            {competitorComparisons.length ? (
              <section className="rounded-lg border border-slate-200 bg-white">
                <div className="border-b border-slate-200 p-4">
                  <h2 className="text-base font-semibold text-slate-950">Competitor strategy</h2>
                  {analysis.competitorComparisons ? (
                    <p className="mt-1 text-sm leading-6 text-slate-600">{analysis.competitorComparisons.biggestGap}</p>
                  ) : null}
                </div>
                <div className="space-y-4 p-4">
                  {analysis.aiCompetitorInsights ? (
                    <div className="rounded-md border border-[#bcd3ff] bg-[#eff5ff] p-4">
                      <p className="text-xs font-medium uppercase tracking-wide text-[#173ea7]">AI strategy</p>
                      <p className="mt-2 text-sm font-semibold text-[#0b1f66]">
                        Strongest: {analysis.aiCompetitorInsights.strongestCompetitor}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-[#173ea7]">
                        {analysis.aiCompetitorInsights.biggestPositioningGap}
                      </p>
                      <div className="mt-4 grid gap-3 md:grid-cols-3">
                        <div className="rounded-md bg-white p-3">
                          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Headline</p>
                          <p className="mt-2 text-sm font-semibold leading-6 text-slate-950">
                            {analysis.aiCompetitorInsights.headlineRewrite}
                          </p>
                        </div>
                        <div className="rounded-md bg-white p-3">
                          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">CTA</p>
                          <p className="mt-2 text-sm font-semibold leading-6 text-slate-950">
                            {analysis.aiCompetitorInsights.ctaRewrite}
                          </p>
                        </div>
                        <div className="rounded-md bg-white p-3">
                          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Proof</p>
                          <p className="mt-2 text-sm font-semibold leading-6 text-slate-950">
                            {analysis.aiCompetitorInsights.proofRecommendation}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : null}
                  {competitorComparisons.map((comparison, index) => (
                    <article key={comparison.competitorUrl} className="rounded-md border border-slate-200 p-3">
                      <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                            Competitor {index + 1}
                          </p>
                          <p className="mt-2 text-sm font-medium leading-6 text-slate-950">{comparison.competitorOffer}</p>
                        </div>
                        <a
                          href={comparison.competitorUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 text-sm font-medium text-[#1d4ed8] hover:text-[#173ea7]"
                        >
                          Open
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </a>
                      </div>
                      <div className="mt-3 grid gap-3 md:grid-cols-4">
                        <div className="rounded-md bg-slate-50 p-3">
                          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Score</p>
                          <p className="mt-2 text-sm font-semibold text-slate-950">{comparison.overallScore}</p>
                        </div>
                        <div className="rounded-md bg-slate-50 p-3">
                          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Headline</p>
                          <p className="mt-2 text-sm font-semibold text-slate-950">{comparison.headlineWinner}</p>
                        </div>
                        <div className="rounded-md bg-slate-50 p-3">
                          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">CTA</p>
                          <p className="mt-2 text-sm font-semibold text-slate-950">{comparison.ctaWinner}</p>
                        </div>
                        <div className="rounded-md bg-slate-50 p-3">
                          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Proof</p>
                          <p className="mt-2 text-sm font-semibold text-slate-950">{comparison.proofWinner}</p>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ) : null}

            <section className="rounded-lg border border-slate-200 bg-white">
              <div className="border-b border-slate-200 p-4">
                <h2 className="text-base font-semibold text-slate-950">Roast</h2>
              </div>
              <div className="space-y-3 p-4">
                {analysis.roast.map((item) => (
                  <p key={item} className="rounded-md bg-slate-50 p-3 text-sm leading-6 text-slate-700">
                    {item}
                  </p>
                ))}
              </div>
            </section>

            <section className="rounded-lg border border-slate-200 bg-white">
              <div className="border-b border-slate-200 p-4">
                <h2 className="text-base font-semibold text-slate-950">Recommendations</h2>
              </div>
              <div className="divide-y divide-slate-200">
                {analysis.recommendations.map((item, index) => (
                  <article key={item.title} className="p-4">
                    <h3 className="text-sm font-semibold text-slate-950">
                      {index + 1}. {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600">{item.why}</p>
                    <p className="mt-2 rounded-md bg-emerald-50 p-3 text-sm leading-6 text-emerald-800">{item.action}</p>
                  </article>
                ))}
              </div>
            </section>
          </div>

          <aside className="space-y-6">
            <section className="rounded-lg border border-slate-200 bg-white">
              <div className="border-b border-slate-200 p-4">
                <h2 className="text-base font-semibold text-slate-950">Conversion blockers</h2>
              </div>
              <div className="divide-y divide-slate-200">
                {analysis.blockers.map((blocker) => (
                  <div key={blocker.area} className="p-4">
                    <div className="flex items-start gap-3">
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-slate-950">{blocker.area}</h3>
                          <span className="rounded-full bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700">
                            {blocker.severity}
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-slate-600">{blocker.finding}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-lg border border-slate-200 bg-white">
              <div className="border-b border-slate-200 p-4">
                <h2 className="text-base font-semibold text-slate-950">Visual findings</h2>
              </div>
              {visualFindings.length ? (
                <div className="divide-y divide-slate-200">
                  {visualFindings.map((finding) => (
                    <div key={`${finding.area}-${finding.finding}`} className="p-4">
                      <div className="flex items-start gap-3">
                        <Eye className="mt-0.5 h-4 w-4 shrink-0 text-[#2563eb]" aria-hidden="true" />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-semibold text-slate-950">{finding.area}</h3>
                            <span className="rounded-full bg-[#eff5ff] px-2 py-1 text-xs font-medium text-[#173ea7]">
                              {finding.severity}
                            </span>
                          </div>
                          <p className="mt-2 text-sm leading-6 text-slate-600">{finding.finding}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="p-4 text-sm leading-6 text-slate-500">No screenshot-based findings were captured.</p>
              )}
            </section>
          </aside>
        </section>
      </div>
    </main>
  );
}
