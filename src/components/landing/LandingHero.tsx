import Link from "next/link";
import { ArrowRight, FileSearch } from "lucide-react";

export default function LandingHero() {
  return (
    <section className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-slate-500">Daily AI briefing for builders</p>
          <h1 className="mt-4 text-[40px] font-semibold leading-[1.05] tracking-tight text-slate-950 sm:text-[56px]">
            Know what changed in AI before your second coffee.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">
            AIBriefHQ scans GitHub, research feeds, product updates, and trusted sources every morning,
            then turns the noise into trends, prompt patterns, tool guidance, and source-backed recommendations.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/brief"
              className="inline-flex h-10 items-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-medium text-white"
            >
              Read today&apos;s brief
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/analyze"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700"
            >
              <FileSearch className="h-4 w-4" aria-hidden="true" />
              Analyze a landing page
            </Link>
          </div>
          <div className="mt-8 grid max-w-2xl gap-3 text-sm text-slate-600 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">62 signals checked</div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">8 changes worth knowing</div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">4 prompts to try today</div>
          </div>
        </div>
      </div>
    </section>
  );
}
