import {
  Activity,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Database,
  FileSearch,
  FlaskConical,
  GitBranch,
  MessageSquareText,
  Newspaper,
} from "lucide-react";

const pipeline = [
  {
    name: "Fetch source signals",
    status: "Ready",
    owner: "Connector layer",
    detail: "GitHub, RSS, docs, Reddit when credentials are available.",
  },
  {
    name: "Normalize and dedupe",
    status: "Ready",
    owner: "Data service",
    detail: "Convert raw posts, repos, and feed entries into one internal signal model.",
  },
  {
    name: "Classify guidance",
    status: "Ready",
    owner: "Summarizer",
    detail: "Use OpenAI when OPENAI_API_KEY is configured, with deterministic fallback otherwise.",
  },
  {
    name: "Publish morning brief",
    status: "Queued",
    owner: "Scheduler",
    detail: "Refresh daily dashboard, confidence scores, and source audit trail at 8:00 AM.",
  },
];

const connectors = [
  { name: "GitHub", icon: GitBranch, health: "Active", notes: "Search, topics, stars, README signals" },
  { name: "RSS / News", icon: Newspaper, health: "Active", notes: "Official feeds and curated publications" },
  { name: "Research", icon: FileSearch, health: "Active", notes: "arXiv cs.AI and cs.CL daily feeds" },
  { name: "DeepMind", icon: Newspaper, health: "Active", notes: "Google DeepMind RSS updates" },
  { name: "Reddit", icon: MessageSquareText, health: "Needs API", notes: "Selected AI subreddits and high-signal posts" },
];

export default function Lab() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-start gap-3">
            <div className="mt-1 flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563eb] text-white shadow-sm shadow-blue-600/20">
              <FlaskConical className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Internal lab</p>
              <h1 className="mt-1 text-[28px] font-semibold tracking-tight text-slate-950">
                Pipeline operations
              </h1>
              <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">
                Monitor the data pipeline that turns public AI signals into daily trends,
                prompt patterns, tool guidance, and keyword definitions.
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <section className="grid gap-3 md:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Pipeline health</p>
              <Activity className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            </div>
            <p className="mt-3 text-2xl font-semibold text-slate-950">Stable</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Next run</p>
              <Clock3 className="h-4 w-4 text-slate-500" aria-hidden="true" />
            </div>
            <p className="mt-3 text-2xl font-semibold text-slate-950">8:00 AM</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Storage</p>
              <Database className="h-4 w-4 text-slate-500" aria-hidden="true" />
            </div>
            <p className="mt-3 text-2xl font-semibold text-slate-950">SQLite MVP</p>
          </div>
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-200 p-4">
              <h2 className="text-xl font-semibold tracking-tight text-slate-950">Pipeline stages</h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Operational steps from source fetch to published morning brief.
              </p>
            </div>
            <div className="divide-y divide-slate-200">
              {pipeline.map((stage) => (
                <article key={stage.name} className="p-4">
                  <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_120px_160px] md:items-start">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-950">{stage.name}</h3>
                      <p className="mt-1 text-sm leading-6 text-slate-600">{stage.detail}</p>
                    </div>
                    <span
                      className={`w-fit rounded-full px-2 py-1 text-xs font-medium ring-1 ${
                        stage.status === "Ready"
                          ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                          : stage.status === "In review"
                            ? "bg-amber-50 text-amber-700 ring-amber-200"
                            : "bg-slate-100 text-slate-700 ring-slate-200"
                      }`}
                    >
                      {stage.status}
                    </span>
                    <p className="text-sm text-slate-500">{stage.owner}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-200 p-4">
              <h2 className="text-xl font-semibold tracking-tight text-slate-950">Connector status</h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Whitelisted source groups and current availability.
              </p>
            </div>
            <div className="divide-y divide-slate-200">
              {connectors.map((connector) => {
                const Icon = connector.icon;
                return (
                  <div key={connector.name} className="p-4">
                    <div className="flex items-start gap-3">
                      <Icon className="mt-1 h-[18px] w-[18px] text-slate-500" aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="text-sm font-semibold text-slate-950">{connector.name}</h3>
                          {connector.health === "Active" ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                          ) : (
                            <CircleAlert className="h-4 w-4 text-amber-600" aria-hidden="true" />
                          )}
                        </div>
                        <p className="mt-1 text-sm leading-6 text-slate-600">{connector.notes}</p>
                        <p className="mt-2 text-xs font-medium text-slate-500">{connector.health}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
