"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { trackProductEvent } from "@/src/lib/telemetry/client";

export default function CopyPromptButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  async function copyValue() {
    await navigator.clipboard.writeText(value);
    trackProductEvent("prompt_copied");
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <button
      type="button"
      onClick={copyValue}
      className="inline-flex h-9 items-center gap-2 rounded-md bg-[#2563eb] px-3 text-sm font-medium text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#1d4ed8]"
    >
      {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
      {copied ? "Copied" : "Copy prompt"}
    </button>
  );
}
