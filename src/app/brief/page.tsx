import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  CircleAlert,
  Clock3,
  ExternalLink,
  FileSearch,
  Gauge,
  GitBranch,
  Newspaper,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { filterKeywords, filterTools, filterTrends } from "@/src/lib/ai-intelligence/query";
import { readReviewAwareDigest } from "@/src/lib/ai-intelligence/apply-reviews";
import { createPromptPowerLibrary } from "@/src/lib/ai-intelligence/prompt-library";
import { readDailyDigest } from "@/src/lib/ai-intelligence/store";

export const dynamic = "force-dynamic";

function StatusBadge({ value }: { value: string }) {
  const className =
    value === "Rising"
      ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
      : value === "New today"
        ? "bg-[#eff5ff] text-[#173ea7] ring-[#bcd3ff]"
        : value === "Declining"
          ? "bg-rose-50 text-rose-700 ring-rose-200"
          : "bg-amber-50 text-amber-700 ring-amber-200";

  return (
    <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ${className}`}>
      {value}
    </span>
  );
}

function SectionHeader({
  id,
  title,
  description,
}: {
  id: string;
  title: string;
  description: string;
}) {
  return (
    <div id={id} className="scroll-mt-20">
      <h2 className="text-xl font-semibold tracking-tight text-slate-950">{title}</h2>
      <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">{description}</p>
    </div>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

export default async function Home(props: PageProps<"/">) {
  const searchParams = await props.searchParams;
  const query = typeof searchParams.q === "string" ? searchParams.q : "";
  const status = typeof searchParams.status === "string" ? searchParams.status : "all";
  const source = typeof searchParams.source === "string" ? searchParams.source : "all";
  const digest = await readReviewAwareDigest(await readDailyDigest());
  const activeSources = digest.sources.filter((source) => source.health === "Active").length;
  const visibleTrends = filterTrends(digest.trends, { q: query, status, source });
  const visibleTools = filterTools(digest.tools, query);
  const visibleKeywords = filterKeywords(digest.keywords, query);
  const promptLibrary = createPromptPowerLibrary({ digest });

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                <span>{formatDate(digest.date)}</span>
                <span className="h-1 w-1 rounded-full bg-slate-300" />
                <span>Updated {formatTime(digest.generatedAt)}</span>
                <span className="h-1 w-1 rounded-full bg-slate-300" />
                <span>{activeSources} active source groups</span>
              </div>
              <h1 className="mt-2 text-[28px] font-semibold tracking-tight text-slate-950">
                Daily AI intelligence brief
              </h1>
              <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">
                A focused morning workspace for AI industry movement, prompt patterns, tool guidance,
                keyword context, and source confidence.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href="#trends"
                className="inline-flex h-9 items-center gap-2 rounded-md bg-[#2563eb] px-3 text-sm font-medium text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#1d4ed8]"
              >
                <Gauge className="h-4 w-4" aria-hidden="true" />
                Review today
              </a>
              <a
                href="#sources"
                className="inline-flex h-9 items-center gap-2 rounded-md border border-[#bcd3ff] bg-white px-3 text-sm font-medium text-[#173ea7] transition hover:bg-[#eff5ff]"
              >
                <FileSearch className="h-4 w-4" aria-hidden="true" />
                Audit sources
              </a>
            </div>
          </div>
        </div>
      </header>

      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {digest.metrics.map((metric) => (
            <div key={metric.label} className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{metric.label}</p>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-medium ${
                    metric.tone === "up" ? "text-emerald-700" : metric.tone === "down" ? "text-rose-700" : "text-slate-500"
                  }`}
                >
                  {metric.tone === "up" ? (
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {metric.change}
                </span>
              </div>
              <p className="mt-3 text-2xl font-semibold text-slate-950">{metric.value}</p>
            </div>
          ))}
        </section>

        <form className="mt-6 rounded-lg border border-slate-200 bg-white p-4" action="/">
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_180px_180px_auto]">
            <label className="block">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Search</span>
              <input
                name="q"
                defaultValue={query}
                placeholder="Search trends, tools, keywords..."
                className="mt-1 h-10 w-full rounded-md border border-slate-200 px-3 text-sm outline-none focus:border-[#2563eb]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Status</span>
              <select
                name="status"
                defaultValue={status}
                className="mt-1 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#2563eb]"
              >
                <option value="all">All statuses</option>
                <option value="Rising">Rising</option>
                <option value="New today">New today</option>
                <option value="Still trending">Still trending</option>
                <option value="Declining">Declining</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Source</span>
              <select
                name="source"
                defaultValue={source}
                className="mt-1 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#2563eb]"
              >
                <option value="all">All sources</option>
                {digest.sources.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex items-end gap-2">
              <button className="h-10 rounded-md bg-[#2563eb] px-4 text-sm font-medium text-white shadow-sm shadow-blue-600/20 hover:bg-[#1d4ed8]" type="submit">
                Apply
              </button>
              <Link
                href="/"
                className="inline-flex h-10 items-center rounded-md border border-slate-200 px-4 text-sm font-medium text-slate-700"
              >
                Reset
              </Link>
            </div>
          </div>
        </form>

        <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(320px,0.8fr)]">
          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-200 p-4">
              <SectionHeader
                id="trends"
                title="What changed today"
                description="Prioritized signals with status, confidence, and source context."
              />
            </div>
            <div className="divide-y divide-slate-200">
              {visibleTrends.map((trend) => (
                <article key={trend.title} className="p-4">
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge value={trend.status} />
                        <span className="text-xs font-medium text-slate-500">Score {trend.score}</span>
                        <span className="text-xs font-medium text-slate-500">{trend.confidence} confidence</span>
                      </div>
                      <h3 className="mt-2 text-base font-semibold text-slate-950">
                        <Link href={`/trends/${encodeURIComponent(trend.id)}`} className="hover:text-[#1d4ed8]">
                          {trend.title}
                        </Link>
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{trend.summary}</p>
                    </div>
                    <div className="shrink-0 rounded-md bg-slate-50 px-3 py-2 text-xs text-slate-600 md:w-44">
                      <p className="font-medium text-slate-700">Sources</p>
                      <p className="mt-1 leading-5">{trend.source}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-[18px] w-[18px] text-emerald-600" aria-hidden="true" />
                <h2 className="text-base font-semibold text-slate-950">Brief quality</h2>
              </div>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-slate-500">Source freshness</dt>
                  <dd className="font-medium text-slate-950">{digest.date}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-slate-500">Avg confidence</dt>
                  <dd className="font-medium text-slate-950">
                    {digest.metrics.find((metric) => metric.label === "High confidence")?.value || "0%"}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-slate-500">Needs review</dt>
                  <dd className="font-medium text-amber-700">Reddit API</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2">
                <Clock3 className="h-[18px] w-[18px] text-slate-500" aria-hidden="true" />
                <h2 className="text-base font-semibold text-slate-950">Next update plan</h2>
              </div>
              <ul className="mt-4 space-y-3 text-sm text-slate-600">
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" aria-hidden="true" />
                  Fetch whitelisted source signals.
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" aria-hidden="true" />
                  Normalize into trends, prompts, tools, and keywords.
                </li>
                <li className="flex gap-2">
                  <CircleAlert className="mt-0.5 h-4 w-4 text-amber-600" aria-hidden="true" />
                  Review low-confidence generated guidance.
                </li>
              </ul>
            </div>
          </aside>
        </section>

        <section className="mt-8 grid min-w-0 gap-6 xl:grid-cols-2">
          <div className="min-w-0 rounded-lg border border-slate-200 bg-white">
            <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-start sm:justify-between">
              <SectionHeader
                id="prompts"
                title="Prompt playbook"
                description="Reusable prompt patterns extracted from today's AI usage signals."
              />
              <Link
                href="/prompts"
                className="inline-flex h-9 w-fit items-center gap-2 rounded-md bg-[#2563eb] px-3 text-sm font-medium text-white shadow-sm shadow-blue-600/20 hover:bg-[#1d4ed8]"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Open library
              </Link>
            </div>
            <div className="grid min-w-0 gap-px bg-slate-200 sm:grid-cols-3">
              {promptLibrary.toolPrompts.slice(0, 3).map((prompt) => (
                <Link
                  key={prompt.id}
                  href={`/prompts?tool=${encodeURIComponent(prompt.tool)}`}
                  className="min-w-0 bg-slate-50 p-4 hover:bg-white"
                >
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{prompt.tool}</p>
                  <p className="mt-2 text-sm font-semibold leading-5 text-slate-950">{prompt.bestFor}</p>
                </Link>
              ))}
            </div>
            <div className="divide-y divide-slate-200">
              {digest.promptTips.map((tip) => (
                <article key={tip.title} className="p-4">
                  <div className="flex items-start gap-3">
                    <Sparkles className="mt-1 h-[18px] w-[18px] shrink-0 text-[#2563eb]" aria-hidden="true" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-slate-950">{tip.title}</h3>
                        <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                          {tip.tool}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{tip.pattern}</p>
                      <p className="mt-3 rounded-md border border-slate-200 bg-slate-50 p-3 text-sm leading-6 text-slate-700">
                        {tip.example}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="min-w-0 rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-200 p-4">
              <SectionHeader
                id="tools"
                title="Tool guidance"
                description="Which AI tools are best suited for today's common workflows."
              />
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="whitespace-nowrap px-4 py-3 font-medium">Tool</th>
                    <th className="min-w-56 px-4 py-3 font-medium">Best for</th>
                    <th className="min-w-64 px-4 py-3 font-medium">Use when</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {visibleTools.map((tool) => (
                    <tr key={tool.name} className="align-top">
                      <td className="whitespace-nowrap px-4 py-4 font-semibold text-slate-950">
                        <Link href={`/tools/${encodeURIComponent(tool.id)}`} className="hover:text-[#1d4ed8]">
                          {tool.name}
                        </Link>
                      </td>
                      <td className="px-4 py-4 leading-6 text-slate-600">{tool.bestFor}</td>
                      <td className="px-4 py-4">
                        <p className="leading-6 text-slate-600">{tool.useWhen}</p>
                        <p className="mt-2 text-xs leading-5 text-amber-700">{tool.caution}</p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="mt-8 grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="min-w-0 rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-200 p-4">
              <SectionHeader
                id="keywords"
                title="Keyword dictionary"
                description="Short explanations for terms that are appearing across today's signals."
              />
            </div>
            <div className="grid gap-px bg-slate-200 sm:grid-cols-2">
              {visibleKeywords.map((entry) => (
                <div key={entry.id} className="bg-white p-4">
                  <h3 className="text-sm font-semibold text-slate-950">
                    <Link href={`/keywords/${encodeURIComponent(entry.id)}`} className="hover:text-[#1d4ed8]">
                      {entry.keyword}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{entry.meaning}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="min-w-0 rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-200 p-4">
              <SectionHeader
                id="sources"
                title="Source coverage"
                description="Trusted inputs grouped by use case, reliability, and current pipeline status."
              />
            </div>
            <div className="divide-y divide-slate-200">
              {digest.sources.map((source) => (
                <div key={source.name} className="grid gap-3 p-4 sm:grid-cols-[140px_120px_minmax(0,1fr)_100px] sm:items-center">
                  <div className="flex items-center gap-2 font-semibold text-slate-950">
                    {source.name === "GitHub" ? (
                      <GitBranch className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    ) : source.name === "RSS / News" ? (
                      <Newspaper className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    ) : (
                      <ExternalLink className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    )}
                    {source.name}
                  </div>
                  <div className="text-sm text-slate-500">{source.type}</div>
                  <div className="text-sm leading-6 text-slate-600">{source.coverage}</div>
                  <div className="text-sm font-medium text-slate-700">{source.health}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
