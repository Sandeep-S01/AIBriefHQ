import { Link2, ShieldCheck } from "lucide-react";

const items = ["source link", "freshness date", "confidence score", "trend status", "practical use case"];

export default function TrustSection() {
  return (
    <section id="sources" className="border-y border-slate-200 bg-slate-950 text-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex max-w-3xl items-start gap-3">
          <ShieldCheck className="mt-1 h-5 w-5 text-emerald-400" aria-hidden="true" />
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Why this brief is not AI slop</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Every useful insight needs receipts. AIBriefHQ keeps sources, confidence, and practical context visible.
            </p>
          </div>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {items.map((item) => (
            <div key={item} className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm text-slate-200">
              <Link2 className="mb-2 h-4 w-4 text-slate-400" aria-hidden="true" />
              {item}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
