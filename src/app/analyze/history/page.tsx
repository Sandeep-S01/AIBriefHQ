import { ArrowLeft, BarChart3, Camera, Filter, Layers3, Search, Sparkles } from "lucide-react";
import Link from "next/link";
import HistoryActions from "@/src/components/landing-analyzer/HistoryActions";
import {
  filterLandingAnalysisHistory,
  summarizeLandingAnalysisHistory,
  type LandingHistoryFilters,
} from "@/src/lib/landing-analyzer/history";
import { readLandingAnalyses } from "@/src/lib/landing-analyzer/store";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function historyFilters(params: Awaited<SearchParams>): LandingHistoryFilters {
  const mode = firstParam(params.mode);
  const score = firstParam(params.score);
  const competitors = firstParam(params.competitors);
  const screenshot = firstParam(params.screenshot);

  return {
    q: firstParam(params.q) || "",
    mode: mode === "rule-based" || mode === "ai-enhanced" ? mode : "all",
    score: score === "strong" || score === "needs-work" || score === "critical" ? score : "all",
    competitors: competitors === "yes" || competitors === "no" ? competitors : "all",
    screenshot: screenshot === "yes" || screenshot === "no" ? screenshot : "all",
  };
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function scoreLabel(score: number) {
  if (score >= 75) return "Strong";
  if (score >= 50) return "Needs work";
  return "Critical";
}

export default async function AnalyzeHistoryPage({ searchParams }: { searchParams: SearchParams }) {
  const filters = historyFilters(await searchParams);
  const analyses = await readLandingAnalyses();
  const filteredAnalyses = filterLandingAnalysisHistory(analyses, filters);
  const summary = summarizeLandingAnalysisHistory(analyses);

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="px-4 py-6 sm:px-6 lg:px-8">
          <Link href="/analyze" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-950">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to analyzer
          </Link>
          <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-4xl">
              <p className="text-sm font-medium text-slate-500">Landing page CRO analyzer</p>
              <h1 className="mt-2 text-[32px] font-semibold tracking-tight text-slate-950">Report history</h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
                Search saved roasts, compare score bands, reopen share links, export markdown, or delete reports that are no
                longer useful.
              </p>
            </div>
            <Link
              href="/analyze"
              className="inline-flex h-10 w-fit items-center gap-2 rounded-md bg-[#2563eb] px-4 text-sm font-medium text-white shadow-sm shadow-blue-600/20 hover:bg-[#1d4ed8]"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              New analysis
            </Link>
          </div>
        </div>
      </header>

      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <section className="grid gap-3 md:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <BarChart3 className="h-5 w-5 text-slate-500" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-slate-500">Saved reports</p>
            <p className="mt-1 text-3xl font-semibold text-slate-950">{summary.total}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <Sparkles className="h-5 w-5 text-slate-500" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-slate-500">Average score</p>
            <p className="mt-1 text-3xl font-semibold text-slate-950">{summary.averageScore}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <Layers3 className="h-5 w-5 text-slate-500" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-slate-500">With competitors</p>
            <p className="mt-1 text-3xl font-semibold text-slate-950">{summary.withCompetitors}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <Camera className="h-5 w-5 text-slate-500" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-slate-500">With screenshots</p>
            <p className="mt-1 text-3xl font-semibold text-slate-950">{summary.withScreenshots}</p>
          </div>
        </section>

        <section className="mt-6 rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 p-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-950">Find reports</h2>
            </div>
          </div>
          <form className="grid gap-3 p-4 lg:grid-cols-[minmax(240px,1fr)_160px_160px_160px_160px_auto]" action="/analyze/history">
            <label className="block">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Search</span>
              <div className="mt-1 flex h-10 items-center gap-2 rounded-md border border-slate-200 px-3">
                <Search className="h-4 w-4 text-slate-400" aria-hidden="true" />
                <input
                  name="q"
                  defaultValue={filters.q}
                  placeholder="Offer, audience, URL"
                  className="min-w-0 flex-1 bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400"
                />
              </div>
            </label>
            <label className="block">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Mode</span>
              <select name="mode" defaultValue={filters.mode} className="mt-1 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-950">
                <option value="all">All modes</option>
                <option value="ai-enhanced">AI enhanced</option>
                <option value="rule-based">Rule-based</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Score</span>
              <select name="score" defaultValue={filters.score} className="mt-1 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-950">
                <option value="all">All scores</option>
                <option value="strong">75+</option>
                <option value="needs-work">50-74</option>
                <option value="critical">Below 50</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Competitors</span>
              <select name="competitors" defaultValue={filters.competitors} className="mt-1 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-950">
                <option value="all">Any</option>
                <option value="yes">Included</option>
                <option value="no">Not included</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Screenshot</span>
              <select name="screenshot" defaultValue={filters.screenshot} className="mt-1 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-950">
                <option value="all">Any</option>
                <option value="yes">Captured</option>
                <option value="no">Missing</option>
              </select>
            </label>
            <div className="flex items-end gap-2">
              <button type="submit" className="inline-flex h-10 items-center justify-center rounded-md bg-[#2563eb] px-4 text-sm font-medium text-white shadow-sm shadow-blue-600/20 hover:bg-[#1d4ed8]">
                Apply
              </button>
              <Link href="/analyze/history" className="inline-flex h-10 items-center justify-center rounded-md border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
                Reset
              </Link>
            </div>
          </form>
        </section>

        <section className="mt-6 rounded-lg border border-slate-200 bg-white">
          <div className="flex flex-col gap-1 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-sm font-semibold text-slate-950">Reports</h2>
            <p className="text-sm text-slate-500">
              Showing {filteredAnalyses.length} of {analyses.length}
            </p>
          </div>

          {filteredAnalyses.length ? (
            <div className="divide-y divide-slate-200">
              {filteredAnalyses.map((analysis) => {
                const competitorCount =
                  analysis.competitorComparisons?.comparisons.length || (analysis.competitorComparison ? 1 : 0);

                return (
                  <article
                    key={analysis.id}
                    className="grid gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_120px_140px_170px_360px] lg:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link href={`/analyze/${analysis.id}`} className="text-sm font-semibold text-slate-950 hover:text-[#1d4ed8]">
                          {analysis.detectedOffer}
                        </Link>
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            analysis.analysisMode === "ai-enhanced"
                              ? "bg-[#eff5ff] text-[#173ea7] ring-1 ring-[#bcd3ff]"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {analysis.analysisMode === "ai-enhanced" ? "AI enhanced" : "Rule-based"}
                        </span>
                      </div>
                      <p className="mt-1 text-sm leading-6 text-slate-600">{analysis.audience}</p>
                      {analysis.url ? <p className="mt-1 truncate text-sm text-slate-500">{analysis.url}</p> : null}
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Score</p>
                      <p className="mt-1 text-lg font-semibold text-slate-950">
                        {analysis.conversionScore} <span className="text-sm font-medium text-slate-500">{scoreLabel(analysis.conversionScore)}</span>
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {competitorCount ? (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
                          {competitorCount} competitor{competitorCount > 1 ? "s" : ""}
                        </span>
                      ) : null}
                      {analysis.screenshot ? (
                        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 ring-1 ring-amber-200">
                          Screenshot
                        </span>
                      ) : null}
                    </div>
                    <p className="text-sm text-slate-500">{formatDate(analysis.createdAt)}</p>
                    <HistoryActions reportId={analysis.id} />
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="p-4 text-sm leading-6 text-slate-500">No reports match these filters.</p>
          )}
        </section>
      </div>
    </main>
  );
}
