import { BarChart3, FileText, History, ShieldCheck } from "lucide-react";
import Link from "next/link";
import AnalyzerForm from "@/src/components/landing-analyzer/AnalyzerForm";
import { readLandingAnalyses } from "@/src/lib/landing-analyzer/store";

export const dynamic = "force-dynamic";

export default async function AnalyzePage() {
  const recentAnalyses = await readLandingAnalyses(5);

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="px-4 py-6 sm:px-6 lg:px-8">
          <div className="max-w-4xl">
            <p className="text-sm font-medium text-[#1d4ed8]">Landing page CRO analyzer</p>
            <h1 className="mt-2 text-[32px] font-semibold tracking-tight text-slate-950">
              Roast a landing page and turn the critique into fixes.
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
              Paste page content or enter a URL to get a conversion score, a direct roast, blockers, and
              10 specific recommendations. This version is deterministic and works without API keys.
            </p>
          </div>
        </div>
      </header>

      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <section className="mb-6 grid gap-3 md:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <FileText className="h-5 w-5 text-[#2563eb]" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-slate-950">Content-first</p>
            <p className="mt-1 text-sm leading-6 text-slate-600">Analyze pasted copy or extract readable text from a URL.</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <BarChart3 className="h-5 w-5 text-[#2563eb]" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-slate-950">Conversion score</p>
            <p className="mt-1 text-sm leading-6 text-slate-600">Score is based on clarity, action path, trust, and urgency.</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <ShieldCheck className="h-5 w-5 text-[#2563eb]" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-slate-950">Saved locally</p>
            <p className="mt-1 text-sm leading-6 text-slate-600">Each analysis is stored in the project data folder.</p>
          </div>
        </section>

        <AnalyzerForm />

        <section className="mt-6 rounded-lg border border-slate-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-sm font-semibold text-slate-950">Recent analyses</h2>
            <Link
              href="/analyze/history"
              className="inline-flex h-9 w-fit items-center gap-2 rounded-md border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <History className="h-4 w-4" aria-hidden="true" />
              View full history
            </Link>
          </div>
          {recentAnalyses.length ? (
            <div className="divide-y divide-slate-200">
              {recentAnalyses.map((analysis) => (
                <Link
                  key={analysis.id}
                  href={`/analyze/${analysis.id}`}
                  className="grid gap-3 p-4 transition hover:bg-slate-50 md:grid-cols-[minmax(0,1fr)_100px_120px_180px] md:items-center"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-950">{analysis.detectedOffer}</p>
                    <p className="mt-1 text-sm text-slate-500">{analysis.audience}</p>
                  </div>
                  <p className="text-sm font-medium text-slate-700">Score {analysis.conversionScore}</p>
                  <span
                    className={`w-fit rounded-full px-2.5 py-1 text-xs font-medium ${
                      analysis.analysisMode === "ai-enhanced"
                        ? "bg-[#eff5ff] text-[#173ea7] ring-1 ring-[#bcd3ff]"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {analysis.analysisMode === "ai-enhanced" ? "AI enhanced" : "Rule-based"}
                  </span>
                  <p className="text-sm text-slate-500">{new Date(analysis.createdAt).toLocaleString()}</p>
                </Link>
              ))}
            </div>
          ) : (
            <p className="p-4 text-sm text-slate-500">No saved analyses yet.</p>
          )}
        </section>
      </div>
    </main>
  );
}
