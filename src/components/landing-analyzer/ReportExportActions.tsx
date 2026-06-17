"use client";

import { Clipboard, Download } from "lucide-react";
import { useState } from "react";
import { trackProductEvent } from "@/src/lib/telemetry/client";

export default function ReportExportActions({ reportId }: { reportId: string }) {
  const [copyLabel, setCopyLabel] = useState("Copy Markdown");
  const markdownUrl = `/api/landing/analyze/${encodeURIComponent(reportId)}/markdown`;

  async function copyMarkdown() {
    const response = await fetch(markdownUrl);
    if (!response.ok) {
      setCopyLabel("Copy failed");
      return;
    }

    await navigator.clipboard.writeText(await response.text());
    trackProductEvent("report_markdown_copied", { reportId });
    setCopyLabel("Copied");
    window.setTimeout(() => setCopyLabel("Copy Markdown"), 1800);
  }

  return (
    <>
      <button
        type="button"
        onClick={copyMarkdown}
        className="inline-flex h-10 items-center gap-2 rounded-md border border-[#bcd3ff] bg-white px-4 text-sm font-medium text-[#173ea7] transition hover:bg-[#eff5ff]"
      >
        <Clipboard className="h-4 w-4" aria-hidden="true" />
        {copyLabel}
      </button>
      <a
        href={markdownUrl}
        download={`landing-cro-report-${reportId}.md`}
        onClick={() => trackProductEvent("report_markdown_downloaded", { reportId })}
        className="inline-flex h-10 items-center gap-2 rounded-md border border-[#bcd3ff] bg-white px-4 text-sm font-medium text-[#173ea7] transition hover:bg-[#eff5ff]"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        Download Markdown
      </a>
    </>
  );
}
