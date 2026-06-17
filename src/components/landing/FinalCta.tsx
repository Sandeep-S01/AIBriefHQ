import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function FinalCta() {
  return (
    <section className="bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-lg border border-[#dbe8ff] bg-white p-6 shadow-sm shadow-blue-950/5">
          <h2 className="text-xl font-semibold tracking-tight text-slate-950">
            Stop treating AI updates like a second inbox.
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Read the daily brief, copy the useful prompt, and decide which AI tool deserves your time today.
          </p>
          <Link
            href="/brief"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-md bg-[#2563eb] px-4 text-sm font-medium text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#1d4ed8]"
          >
            Read today&apos;s brief
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
