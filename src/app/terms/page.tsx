import Link from "next/link";

const sections = [
  {
    title: "Use of the service",
    body: "AIBriefHQ is an AI intelligence and productivity workspace. Outputs are informational and should be reviewed before business, legal, financial, or technical decisions.",
  },
  {
    title: "Source attribution",
    body: "Briefs and recommendations should preserve source links where available. Users are responsible for validating third-party source terms before republishing content.",
  },
  {
    title: "Generated content",
    body: "AI-generated summaries, prompt suggestions, and CRO recommendations can be incomplete or wrong. Treat them as decision support, not as a substitute for expert review.",
  },
  {
    title: "Production deployment",
    body: "Operators are responsible for configuring secure environment variables, durable storage, monitoring, and access control before using AIBriefHQ in production.",
  },
];

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Link href="/" className="text-sm font-medium text-[#1d4ed8] hover:text-[#173ea7]">
          Back to AIBriefHQ
        </Link>
        <h1 className="mt-6 text-[32px] font-semibold tracking-tight text-slate-950">Terms of Use</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          These starter terms document expected use and operational responsibilities. Review them before public launch.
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
