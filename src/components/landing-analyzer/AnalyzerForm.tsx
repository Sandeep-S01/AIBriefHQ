"use client";

import { useState } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import type { LandingAnalysis } from "@/src/lib/landing-analyzer/analyzer";

const SAMPLE_CONTENT = `AIBriefHQ
Daily AI briefing for builders.
AIBriefHQ scans GitHub, research feeds, product updates, and trusted sources every morning, then turns the noise into trends, prompt patterns, tool guidance, and source-backed recommendations.
Read today's brief. See source coverage.`;

type ApiResponse = {
  analysis?: LandingAnalysis;
  error?: { message: string };
};

export default function AnalyzerForm() {
  const [url, setUrl] = useState("");
  const [competitorUrls, setCompetitorUrls] = useState(["", "", ""]);
  const [content, setContent] = useState(SAMPLE_CONTENT);
  const [analysis, setAnalysis] = useState<LandingAnalysis | null>(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/landing/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, competitorUrls: competitorUrls.filter((item) => item.trim()), content }),
      });
      const payload = (await response.json()) as ApiResponse;

      if (!response.ok || !payload.analysis) {
        throw new Error(payload.error?.message || "Unable to analyze this page.");
      }

      setAnalysis(payload.analysis);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to analyze this page.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
      <form onSubmit={handleSubmit} className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
        <div>
          <p className="text-sm font-semibold text-slate-950">Landing page input</p>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            Paste page copy for the most control, or clear the text area and enter a URL to fetch the page automatically.
          </p>
        </div>

        <label className="mt-5 block">
          <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Page URL</span>
          <input
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://example.com"
            className="mt-1 h-10 w-full rounded-md border border-slate-200 px-3 text-sm outline-none transition focus:border-[#2563eb]"
          />
        </label>

        <div className="mt-4">
          <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Competitor URLs optional</span>
          <div className="mt-1 space-y-2">
            {competitorUrls.map((competitorUrl, index) => (
              <input
                key={index}
                value={competitorUrl}
                onChange={(event) =>
                  setCompetitorUrls((current) =>
                    current.map((item, itemIndex) => (itemIndex === index ? event.target.value : item))
                  )
                }
                placeholder={`https://competitor-${index + 1}.com`}
                className="h-10 w-full rounded-md border border-slate-200 px-3 text-sm outline-none transition focus:border-[#2563eb]"
              />
            ))}
          </div>
        </div>

        <label className="mt-4 block">
          <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Landing page content optional if URL is set</span>
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={14}
            className="mt-1 w-full resize-y rounded-md border border-slate-200 px-3 py-2 text-sm leading-6 outline-none transition focus:border-[#2563eb]"
          />
        </label>

        {error ? (
          <div className="mt-4 flex gap-2 rounded-md border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-md bg-[#2563eb] px-4 text-sm font-medium text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          )}
          Analyze conversion blockers
        </button>
      </form>

      <section className="rounded-lg border border-slate-200 bg-white">
        {analysis ? (
          <div>
            <div className="border-b border-slate-200 p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-950">CRO roast</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    Offer: {analysis.detectedOffer} for {analysis.audience}
                  </p>
                  <p className="mt-1 text-xs font-medium uppercase tracking-wide text-slate-500">
                    Source: {analysis.inputSource === "url" ? "Extracted from URL" : "Pasted content"}
                  </p>
                  <span
                    className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                      analysis.analysisMode === "ai-enhanced"
                        ? "bg-[#eff5ff] text-[#173ea7] ring-1 ring-[#bcd3ff]"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {analysis.analysisMode === "ai-enhanced" ? "AI enhanced" : "Rule-based"}
                  </span>
                </div>
                <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-center">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Score</p>
                  <p className="text-xl font-semibold text-slate-950">{analysis.conversionScore}</p>
                </div>
              </div>
            </div>

            <div className="space-y-5 p-4 sm:p-5">
              <div className="space-y-2">
                {analysis.roast.map((item) => (
                  <p key={item} className="rounded-md bg-slate-50 p-3 text-sm leading-6 text-slate-700">
                    {item}
                  </p>
                ))}
              </div>

              <div>
                <h2 className="text-sm font-semibold text-slate-950">Conversion blockers</h2>
                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  {analysis.blockers.map((blocker) => (
                    <div key={blocker.area} className="rounded-md border border-slate-200 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-slate-950">{blocker.area}</p>
                        <span className="rounded-full bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700">
                          {blocker.severity}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{blocker.finding}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-sm font-semibold text-slate-950">10 CRO recommendations</h2>
                <div className="mt-3 space-y-3">
                  {analysis.recommendations.map((item, index) => (
                    <article key={item.title} className="rounded-md border border-slate-200 p-3">
                      <div className="flex gap-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#2563eb] text-xs font-semibold text-white">
                          {index + 1}
                        </span>
                        <div>
                          <h3 className="text-sm font-semibold text-slate-950">{item.title}</h3>
                          <p className="mt-1 text-sm leading-6 text-slate-600">{item.why}</p>
                          <p className="mt-2 flex gap-2 rounded-md bg-emerald-50 p-3 text-sm leading-6 text-emerald-800">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                            {item.action}
                          </p>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              {analysis.competitorComparisons || analysis.competitorComparison ? (
                <div>
                  <h2 className="text-sm font-semibold text-slate-950">Competitor comparison</h2>
                  <div className="mt-3 rounded-md border border-slate-200 p-3">
                    <p className="text-sm font-medium text-slate-950">
                      Strongest competitor:{" "}
                      {analysis.competitorComparisons?.strongestCompetitorUrl ||
                        analysis.competitorComparison?.competitorUrl}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {analysis.competitorComparisons?.biggestGap || analysis.competitorComparison?.adapt}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="flex min-h-[520px] flex-col justify-center p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#2563eb] text-white shadow-sm shadow-blue-600/20">
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-5 text-xl font-semibold tracking-tight text-slate-950">
              Your roast appears here.
            </h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
              The first version checks offer clarity, trust, problem tension, urgency, and CTA quality,
              then returns a practical rewrite plan you can apply immediately.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
