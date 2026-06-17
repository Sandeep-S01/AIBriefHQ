"use client";

import { Download, ExternalLink, Share2, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function HistoryActions({ reportId }: { reportId: string }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  async function deleteReport() {
    const confirmed = window.confirm("Delete this analysis report? This also removes its screenshot if one exists.");
    if (!confirmed) return;

    setIsDeleting(true);
    const response = await fetch(`/api/landing/analyze/${encodeURIComponent(reportId)}`, {
      method: "DELETE",
    });

    setIsDeleting(false);
    if (response.ok) {
      router.refresh();
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Link
        href={`/analyze/${reportId}`}
        className="inline-flex h-9 items-center gap-2 rounded-md border border-[#bcd3ff] px-3 text-sm font-medium text-[#173ea7] hover:bg-[#eff5ff]"
      >
        <ExternalLink className="h-4 w-4" aria-hidden="true" />
        Open
      </Link>
      <Link
        href={`/share/analyze/${reportId}`}
        className="inline-flex h-9 items-center gap-2 rounded-md border border-[#bcd3ff] px-3 text-sm font-medium text-[#173ea7] hover:bg-[#eff5ff]"
      >
        <Share2 className="h-4 w-4" aria-hidden="true" />
        Share
      </Link>
      <a
        href={`/api/landing/analyze/${reportId}/markdown`}
        download={`landing-cro-report-${reportId}.md`}
        className="inline-flex h-9 items-center gap-2 rounded-md border border-[#bcd3ff] px-3 text-sm font-medium text-[#173ea7] hover:bg-[#eff5ff]"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        Markdown
      </a>
      <button
        type="button"
        onClick={deleteReport}
        disabled={isDeleting}
        className="inline-flex h-9 items-center gap-2 rounded-md border border-rose-200 px-3 text-sm font-medium text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
        {isDeleting ? "Deleting" : "Delete"}
      </button>
    </div>
  );
}
