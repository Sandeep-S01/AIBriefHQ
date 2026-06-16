import { CheckCircle2, XCircle } from "lucide-react";

const before = ["20 tabs open", "3 newsletters skimmed", "Reddit rabbit holes", "No clear action"];
const after = ["Top changes summarized", "Prompt ideas extracted", "Tools compared", "Sources attached"];

export default function MorningPain() {
  return (
    <section className="bg-slate-50">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-xl font-semibold tracking-tight text-slate-950">Before AIBriefHQ</h2>
          <div className="mt-5 space-y-3">
            {before.map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-slate-600">
                <XCircle className="h-4 w-4 text-rose-600" aria-hidden="true" />
                {item}
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-xl font-semibold tracking-tight text-slate-950">After AIBriefHQ</h2>
          <div className="mt-5 space-y-3">
            {after.map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-slate-600">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
