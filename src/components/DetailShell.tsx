import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";

interface DetailShellProps {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
  sourceUrls?: string[];
}

export default function DetailShell({
  eyebrow,
  title,
  description,
  children,
  sourceUrls = [],
}: DetailShellProps) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-950"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to brief
          </Link>
          <p className="mt-5 text-xs font-medium uppercase tracking-wide text-slate-500">{eyebrow}</p>
          <h1 className="mt-2 max-w-4xl text-[28px] font-semibold tracking-tight text-slate-950">{title}</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{description}</p>
        </div>
      </header>

      <div className="grid gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:px-8">
        <main className="space-y-6">{children}</main>
        <aside className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-slate-950">Source links</h2>
          {sourceUrls.length > 0 ? (
            <div className="mt-3 space-y-2">
              {sourceUrls.map((url) => (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-start gap-2 rounded-md border border-slate-200 p-3 text-sm leading-5 text-slate-700 hover:bg-slate-50"
                >
                  <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <span className="break-all">{url}</span>
                </a>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm leading-6 text-slate-500">
              No direct source link is attached to this item yet.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
