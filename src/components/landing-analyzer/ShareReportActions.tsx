"use client";

import { Clipboard, Share2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function ShareReportActions({ reportId }: { reportId: string }) {
  const [copyLabel, setCopyLabel] = useState("Copy Share Link");
  const sharePath = `/share/analyze/${encodeURIComponent(reportId)}`;

  async function copyShareLink() {
    const absoluteUrl = `${window.location.origin}${sharePath}`;
    await navigator.clipboard.writeText(absoluteUrl);
    setCopyLabel("Copied");
    window.setTimeout(() => setCopyLabel("Copy Share Link"), 1800);
  }

  return (
    <>
      <button
        type="button"
        onClick={copyShareLink}
        className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
      >
        <Clipboard className="h-4 w-4" aria-hidden="true" />
        {copyLabel}
      </button>
      <Link
        href={sharePath}
        className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
      >
        <Share2 className="h-4 w-4" aria-hidden="true" />
        Share Report
      </Link>
    </>
  );
}
