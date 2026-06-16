import Link from "next/link";
import { ArrowRight, Sparkles, Wrench } from "lucide-react";

export default function BriefPreview() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-xl font-semibold tracking-tight text-slate-950">Today&apos;s briefing preview</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            One useful brief connects the trend, the prompt to try, and the tool choice.
          </p>
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <article className="rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Trend</p>
            <h3 className="mt-2 text-base font-semibold text-slate-950">
              Agent workflows are becoming managed cloud workspaces
            </h3>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Teams are moving beyond chatbots into repeatable work execution with permissions, traces, and source context.
            </p>
          </article>
          <article className="rounded-lg border border-slate-200 bg-slate-50 p-5">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Prompt
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-700">
              Analyze this AI trend for a SaaS founder. Return what changed, who cares, the product opportunity,
              risks, and one experiment to run this week.
            </p>
          </article>
          <article className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
              <Wrench className="h-4 w-4" aria-hidden="true" />
              Tool fit
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              GPT for structured workflow design. Claude for long-context review. Cursor for implementation loops.
            </p>
          </article>
        </div>
        <Link href="/brief" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-slate-950">
          Open the full brief
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
