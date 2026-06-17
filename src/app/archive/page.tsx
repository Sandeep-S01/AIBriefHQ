import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, CalendarDays } from "lucide-react";
import { listDigestDates, readDailyDigest } from "@/src/lib/ai-intelligence/store";

export const dynamic = "force-dynamic";

function delta(current: number, previous: number) {
  const value = current - previous;
  return {
    label: value >= 0 ? `+${value}` : String(value),
    tone: value >= 0 ? "up" : "down",
  };
}

export default async function ArchivePage(props: PageProps<"/archive">) {
  const searchParams = await props.searchParams;
  const dates = await listDigestDates();
  const selectedDate = typeof searchParams.date === "string" ? searchParams.date : dates[0] || new Date().toISOString().slice(0, 10);
  const current = await readDailyDigest(selectedDate);
  const previousDate = dates.find((date) => date < selectedDate);
  const previous = previousDate ? await readDailyDigest(previousDate) : null;

  const comparisons = [
    {
      label: "Signals",
      current: Number(current.metrics.find((metric) => metric.label === "Signals reviewed")?.value || 0),
      previous: Number(previous?.metrics.find((metric) => metric.label === "Signals reviewed")?.value || 0),
    },
    { label: "Trends", current: current.trends.length, previous: previous?.trends.length || 0 },
    { label: "Prompt tips", current: current.promptTips.length, previous: previous?.promptTips.length || 0 },
    { label: "Keywords", current: current.keywords.length, previous: previous?.keywords.length || 0 },
  ];

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="px-4 py-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Archive</p>
          <h1 className="mt-1 text-[28px] font-semibold tracking-tight text-slate-950">Digest history</h1>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">
            Review stored daily digests and compare activity against the previous saved day.
          </p>
        </div>
      </header>

      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <form className="rounded-lg border border-slate-200 bg-white p-4">
          <label className="block max-w-sm">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Digest date</span>
            <select
              name="date"
              defaultValue={selectedDate}
              className="mt-1 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#2563eb]"
            >
              {dates.length > 0 ? (
                dates.map((date) => (
                  <option key={date} value={date}>
                    {date}
                  </option>
                ))
              ) : (
                <option value={selectedDate}>{selectedDate}</option>
              )}
            </select>
          </label>
          <button className="mt-3 h-10 rounded-md bg-[#2563eb] px-4 text-sm font-medium text-white shadow-sm shadow-blue-600/20 hover:bg-[#1d4ed8]" type="submit">
            Load date
          </button>
        </form>

        <section className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {comparisons.map((item) => {
            const change = delta(item.current, item.previous);
            return (
              <div key={item.label} className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">{item.label}</p>
                  <span className={`inline-flex items-center gap-1 text-xs font-medium ${change.tone === "up" ? "text-emerald-700" : "text-rose-700"}`}>
                    {change.tone === "up" ? (
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {change.label}
                  </span>
                </div>
                <p className="mt-3 text-2xl font-semibold text-slate-950">{item.current}</p>
              </div>
            );
          })}
        </section>

        <section className="mt-6 rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 p-4">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-[18px] w-[18px] text-slate-500" aria-hidden="true" />
              <h2 className="text-xl font-semibold tracking-tight text-slate-950">Top trends on {current.date}</h2>
            </div>
          </div>
          <div className="divide-y divide-slate-200">
            {current.trends.map((trend) => (
              <article key={trend.id} className="p-4">
                <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                  <div>
                    <Link href={`/trends/${encodeURIComponent(trend.id)}`} className="text-base font-semibold text-slate-950 hover:text-[#1d4ed8]">
                      {trend.title}
                    </Link>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{trend.summary}</p>
                  </div>
                  <span className="w-fit rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                    {trend.status}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
