import Link from "next/link";

const sections = [
  {
    title: "What AIBriefHQ stores",
    body: "AIBriefHQ stores generated daily briefs, source metadata, review decisions, and landing page analysis reports needed to operate the product. Local development stores this in the project data folder; production deployments should use durable storage.",
  },
  {
    title: "External sources",
    body: "The app fetches source-backed AI signals from configured providers such as GitHub and public RSS feeds. Optional API keys may enable additional sources or AI summaries.",
  },
  {
    title: "AI processing",
    body: "When OpenAI API credentials are configured, selected source text and landing page analysis inputs may be sent to OpenAI to generate summaries, recommendations, and comparisons. Without credentials, deterministic local fallback logic is used.",
  },
  {
    title: "Admin and access data",
    body: "Admin protection is controlled by deployment environment variables. Do not put secret tokens in public URLs in production environments.",
  },
];

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Link href="/" className="text-sm font-medium text-[#1d4ed8] hover:text-[#173ea7]">
          Back to AIBriefHQ
        </Link>
        <h1 className="mt-6 text-[32px] font-semibold tracking-tight text-slate-950">Privacy Policy</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          This policy describes the current production-readiness baseline for AIBriefHQ. Review it with legal counsel
          before accepting real customer data.
        </p>
        <div className="mt-8 space-y-4">
          {sections.map((section) => (
            <section key={section.title} className="rounded-lg border border-slate-200 bg-white p-5">
              <h2 className="text-lg font-semibold text-slate-950">{section.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{section.body}</p>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
