"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  BookOpenText,
  ChartNoAxesCombined,
  CircleDot,
  Database,
  ClipboardCheck,
  History,
  FlaskConical,
  Gauge,
  ScanText,
  Search,
  Sparkles,
  Wrench,
} from "lucide-react";
import { isNavItemActive } from "@/src/lib/navigation";

const navItems = [
  { label: "Home", href: "/", icon: Gauge },
  { label: "Today's Brief", href: "/brief", icon: ChartNoAxesCombined },
  { label: "Prompt Library", href: "/prompts", icon: Sparkles },
  { label: "Tool Compare", href: "/brief#tools", icon: Wrench },
  { label: "Keywords", href: "/brief#keywords", icon: BookOpenText },
  { label: "Sources", href: "/brief#sources", icon: Database },
  { label: "Analyze Page", href: "/analyze", icon: ScanText },
  { label: "Archive", href: "/archive", icon: History },
  { label: "Review Queue", href: "/admin/review", icon: ClipboardCheck },
  { label: "Lab", href: "/lab", icon: FlaskConical },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-slate-200 lg:bg-white">
        <div className="flex h-16 items-center gap-3 border-b border-[#dbe8ff] px-5">
          <Image src="/brand/aibriefhq-mark.svg" alt="" width={36} height={36} className="h-9 w-9 rounded-lg" priority />
          <div>
            <p className="text-sm font-semibold text-slate-950">AIBriefHQ</p>
            <p className="text-xs text-[#1d4ed8]">Signal intelligence</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isNavItemActive(item.href, pathname);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-[#2563eb] text-white shadow-sm shadow-blue-600/20"
                    : "text-slate-600 hover:bg-[#eff5ff] hover:text-[#173ea7]"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4">
          <div className="rounded-lg border border-[#dbe8ff] bg-[#eff5ff] p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[#173ea7]">
              <CircleDot className="h-3.5 w-3.5 text-[#2563eb]" aria-hidden="true" />
              Morning sync ready
            </div>
            <p className="mt-2 text-xs leading-5 text-slate-600">
              Daily source checks refresh the brief at 8:00 AM.
            </p>
          </div>
        </div>
      </aside>

      <header className="sticky top-0 z-30 border-b border-[#dbe8ff] bg-white/95 backdrop-blur lg:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <Image src="/brand/aibriefhq-mark.svg" alt="" width={32} height={32} className="h-8 w-8 rounded-md" priority />
            <span className="text-sm font-semibold text-slate-950">AIBriefHQ</span>
          </Link>
          <Link
            href="/brief"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-[#bcd3ff] px-3 text-sm font-medium text-[#173ea7]"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            Brief
          </Link>
        </div>
        <nav
          className="flex gap-2 overflow-x-auto border-t border-[#eff5ff] px-4 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Mobile main"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isNavItemActive(item.href, pathname);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-md border px-3 text-sm font-medium ${
                  active
                    ? "border-[#2563eb] bg-[#eff5ff] text-[#173ea7]"
                    : "border-[#dbe8ff] bg-white text-slate-700 hover:text-[#173ea7]"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
    </>
  );
}
