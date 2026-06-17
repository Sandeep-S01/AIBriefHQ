# Landing Page CRO Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert the current dashboard-first root page into a conversion-focused landing page while preserving the live AI intelligence dashboard under `/brief`.

**Architecture:** Keep the root Next.js App Router project. Move the current server-rendered dashboard from `/` to `/brief`, make `/` a static marketing/conversion page, update navigation for public vs product use, and add focused CRO sections based on the roast: pain, promise, preview, trust, before/after, audience fit, and calls to action.

**Tech Stack:** Next.js 16 App Router, React 19 Server Components, TypeScript, Tailwind CSS v4, lucide-react.

---

## Product Direction

The landing page should sell this promise:

> Stop chasing AI updates. Every morning, AIBriefHQ tells you what changed, why it matters, what prompt to try, and which tool to use.

The product dashboard still exists. The landing page explains the value before dropping users into the workspace.

Primary conversion action:

```text
Read today's brief
```

Secondary conversion action:

```text
See source coverage
```

Optional later conversion action:

```text
Join the morning brief waitlist
```

## File Structure

Create:
- `src/app/brief/page.tsx` - current dashboard moved from `src/app/page.tsx`.
- `src/components/landing/LandingHero.tsx` - headline, subheadline, primary/secondary CTA, credibility strip.
- `src/components/landing/MorningPain.tsx` - before/after pain section.
- `src/components/landing/BriefPreview.tsx` - conversion asset showing one trend + prompt + tool guidance.
- `src/components/landing/TrustSection.tsx` - “Why this brief is not AI slop” source/confidence proof.
- `src/components/landing/WhoItsFor.tsx` - target audience and “not for” positioning.
- `src/components/landing/FinalCta.tsx` - bottom CTA.

Modify:
- `src/app/page.tsx` - replace dashboard with landing page composition.
- `src/components/Navbar.tsx` - change public nav labels and point Today/Brief to `/brief`; reduce internal/admin emphasis.
- `src/app/layout.tsx` - metadata update for landing page.
- `README.md` - document `/` as landing page and `/brief` as dashboard.

Do not modify:
- `src/lib/ai-intelligence/*` unless a type error forces a narrow import adjustment.
- API routes unless a link/reference needs updating.

---

### Task 1: Move Dashboard to `/brief`

**Files:**
- Create: `src/app/brief/page.tsx`
- Modify: `src/app/page.tsx`

- [ ] **Step 1: Copy current dashboard page to `/brief`**

Create `src/app/brief/page.tsx` with the current content of `src/app/page.tsx`, including:

```tsx
export const dynamic = "force-dynamic";
```

Keep all current imports:

```tsx
import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  CircleAlert,
  Clock3,
  ExternalLink,
  FileSearch,
  Gauge,
  GitBranch,
  Newspaper,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { filterKeywords, filterTools, filterTrends } from "@/src/lib/ai-intelligence/query";
import { readReviewAwareDigest } from "@/src/lib/ai-intelligence/apply-reviews";
import { readDailyDigest } from "@/src/lib/ai-intelligence/store";
```

- [ ] **Step 2: Replace root page with a temporary placeholder**

Temporarily replace `src/app/page.tsx` with:

```tsx
import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-white px-6 py-16">
      <h1 className="text-[28px] font-semibold tracking-tight text-slate-950">
        Stop chasing AI updates.
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
        AIBriefHQ turns daily AI source noise into trends, prompt ideas, tool guidance, and keyword context.
      </p>
      <Link
        href="/brief"
        className="mt-6 inline-flex h-10 items-center rounded-md bg-slate-950 px-4 text-sm font-medium text-white"
      >
        Read today&apos;s brief
      </Link>
    </main>
  );
}
```

- [ ] **Step 3: Run build check**

Run:

```bash
npm run build
```

Expected: build succeeds and route list includes both `/` and `/brief`.

---

### Task 2: Create Landing Components

**Files:**
- Create: `src/components/landing/LandingHero.tsx`
- Create: `src/components/landing/MorningPain.tsx`
- Create: `src/components/landing/BriefPreview.tsx`
- Create: `src/components/landing/TrustSection.tsx`
- Create: `src/components/landing/WhoItsFor.tsx`
- Create: `src/components/landing/FinalCta.tsx`

- [ ] **Step 1: Add `LandingHero`**

Create `src/components/landing/LandingHero.tsx`:

```tsx
import Link from "next/link";
import { ArrowRight, FileSearch } from "lucide-react";

export default function LandingHero() {
  return (
    <section className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-slate-500">Daily AI briefing for builders</p>
          <h1 className="mt-4 text-[40px] font-semibold leading-[1.05] tracking-tight text-slate-950 sm:text-[56px]">
            Know what changed in AI before your second coffee.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">
            AIBriefHQ scans GitHub, research feeds, product updates, and trusted sources every morning,
            then turns the noise into trends, prompt patterns, tool guidance, and source-backed recommendations.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/brief"
              className="inline-flex h-10 items-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-medium text-white"
            >
              Read today&apos;s brief
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href="#sources"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700"
            >
              <FileSearch className="h-4 w-4" aria-hidden="true" />
              See source coverage
            </a>
          </div>
          <div className="mt-8 grid max-w-2xl gap-3 text-sm text-slate-600 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">62 signals checked</div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">8 changes worth knowing</div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">4 prompts to try today</div>
          </div>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Add `MorningPain`**

Create `src/components/landing/MorningPain.tsx`:

```tsx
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
```

- [ ] **Step 3: Add `BriefPreview`**

Create `src/components/landing/BriefPreview.tsx`:

```tsx
import Link from "next/link";
import { ArrowRight, Sparkles, Wrench } from "lucide-react";

export default function BriefPreview() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-xl font-semibold tracking-tight text-slate-950">Today&apos;s briefing preview</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            One useful brief connects the trend, the prompt to try, and the tool choice.
          </p>
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <article className="rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Trend</p>
            <h3 className="mt-2 text-base font-semibold text-slate-950">
              Agent workflows are becoming managed cloud workspaces
            </h3>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Teams are moving beyond chatbots into repeatable work execution with permissions, traces, and source context.
            </p>
          </article>
          <article className="rounded-lg border border-slate-200 bg-slate-50 p-5">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Prompt
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-700">
              Analyze this AI trend for a SaaS founder. Return what changed, who cares, the product opportunity,
              risks, and one experiment to run this week.
            </p>
          </article>
          <article className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
              <Wrench className="h-4 w-4" aria-hidden="true" />
              Tool fit
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              GPT for structured workflow design. Claude for long-context review. Cursor for implementation loops.
            </p>
          </article>
        </div>
        <Link href="/brief" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-slate-950">
          Open the full brief
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Add `TrustSection`**

Create `src/components/landing/TrustSection.tsx`:

```tsx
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
```

- [ ] **Step 5: Add `WhoItsFor`**

Create `src/components/landing/WhoItsFor.tsx`:

```tsx
const forUsers = [
  "founders tracking AI product shifts",
  "marketers looking for prompt and tool advantages",
  "builders deciding what to test next",
  "teams tired of noisy AI newsletters",
];

const notForUsers = [
  "generic tech news readers",
  "people looking for viral AI drama",
  "anyone who wants 100 links and no opinion",
];

export default function WhoItsFor() {
  return (
    <section className="bg-white">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-950">Built for</h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
            {forUsers.map((item) => (
              <li key={item}>- {item}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-950">Not for</h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
            {notForUsers.map((item) => (
              <li key={item}>- {item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 6: Add `FinalCta`**

Create `src/components/landing/FinalCta.tsx`:

```tsx
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function FinalCta() {
  return (
    <section className="bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-semibold tracking-tight text-slate-950">
            Stop treating AI updates like a second inbox.
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Read the daily brief, copy the useful prompt, and decide which AI tool deserves your time today.
          </p>
          <Link
            href="/brief"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-medium text-white"
          >
            Read today&apos;s brief
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 7: Run lint**

Run:

```bash
npm run lint
```

Expected: no lint errors.

---

### Task 3: Compose Root Landing Page

**Files:**
- Modify: `src/app/page.tsx`

- [ ] **Step 1: Replace placeholder with landing composition**

Replace `src/app/page.tsx` with:

```tsx
import BriefPreview from "@/src/components/landing/BriefPreview";
import FinalCta from "@/src/components/landing/FinalCta";
import LandingHero from "@/src/components/landing/LandingHero";
import MorningPain from "@/src/components/landing/MorningPain";
import TrustSection from "@/src/components/landing/TrustSection";
import WhoItsFor from "@/src/components/landing/WhoItsFor";

export default function LandingPage() {
  return (
    <main className="bg-white">
      <LandingHero />
      <MorningPain />
      <BriefPreview />
      <TrustSection />
      <WhoItsFor />
      <FinalCta />
    </main>
  );
}
```

- [ ] **Step 2: Run route smoke check**

Run:

```bash
npm run build
```

Expected: build succeeds.

---

### Task 4: Update Navigation for Landing vs Product

**Files:**
- Modify: `src/components/Navbar.tsx`

- [ ] **Step 1: Update nav item hrefs**

Change `navItems` to:

```tsx
const navItems = [
  { label: "Home", href: "/", icon: Gauge, active: true },
  { label: "Today&apos;s Brief", href: "/brief", icon: ChartNoAxesCombined },
  { label: "Prompt Playbook", href: "/brief#prompts", icon: Sparkles },
  { label: "Tool Compare", href: "/brief#tools", icon: Wrench },
  { label: "Keywords", href: "/brief#keywords", icon: BookOpenText },
  { label: "Sources", href: "/brief#sources", icon: Database },
  { label: "Archive", href: "/archive", icon: History },
  { label: "Review Queue", href: "/admin/review", icon: ClipboardCheck },
  { label: "Lab", href: "/lab", icon: FlaskConical },
];
```

In JSX text, use `Today&apos;s Brief` only in rendered markup if needed; in the string use `"Today's Brief"`.

- [ ] **Step 2: Update sidebar footer copy**

Change:

```tsx
GitHub, RSS, docs, and curated source checks run at 8:00 AM.
```

to:

```tsx
Daily source checks refresh the brief at 8:00 AM.
```

- [ ] **Step 3: Update mobile CTA**

Change mobile header CTA from `Sources` link to:

```tsx
<Link href="/brief" ...>
  <Search className="h-4 w-4" aria-hidden="true" />
  Brief
</Link>
```

- [ ] **Step 4: Run lint**

Run:

```bash
npm run lint
```

Expected: no lint errors.

---

### Task 5: Update Metadata and Docs

**Files:**
- Modify: `src/app/layout.tsx`
- Modify: `README.md`

- [ ] **Step 1: Update metadata**

In `src/app/layout.tsx`, set:

```tsx
export const metadata: Metadata = {
  title: "AIBriefHQ - Daily AI Briefing for Builders",
  description:
    "Stop chasing AI updates. AIBriefHQ turns daily source noise into trends, prompt ideas, tool guidance, and keyword context.",
};
```

- [ ] **Step 2: Update README routes**

In `README.md`, update main routes:

```text
/                 Conversion landing page
/brief            Daily intelligence dashboard
/lab              Pipeline operations
/archive          Saved digest history and comparison
/admin/review     Review, edit, approve, or reject generated items
/api/daily        Current digest JSON
/api/daily/update Manual update endpoint
/api/cron/daily   Scheduler endpoint
```

- [ ] **Step 3: Add landing page note**

Add:

```md
## Landing Page

The root route `/` is a conversion-focused landing page. The working product dashboard lives at `/brief`.
This split keeps first-time visitors focused on the value proposition before sending them into the app workspace.
```

- [ ] **Step 4: Run build**

Run:

```bash
npm run build
```

Expected: build succeeds.

---

### Task 6: Live Verification

**Files:**
- No file edits unless verification fails.

- [ ] **Step 1: Run full verification**

Run:

```bash
npm run lint
npm run build
```

Expected: both pass.

- [ ] **Step 2: Start or reuse local dev server**

Run:

```bash
npm run dev
```

If port `3000` is already in use by this app, reuse it.

- [ ] **Step 3: Check public and product routes**

Run:

```powershell
(Invoke-WebRequest -Uri 'http://127.0.0.1:3000' -UseBasicParsing).StatusCode
(Invoke-WebRequest -Uri 'http://127.0.0.1:3000/brief' -UseBasicParsing).StatusCode
(Invoke-WebRequest -Uri 'http://127.0.0.1:3000/archive' -UseBasicParsing).StatusCode
(Invoke-WebRequest -Uri 'http://127.0.0.1:3000/admin/review' -UseBasicParsing).StatusCode
```

Expected: all return `200`.

- [ ] **Step 4: Manual visual QA**

Open:

```text
http://localhost:3000
```

Check:

- Hero says “Know what changed in AI before your second coffee.”
- Primary CTA goes to `/brief`.
- There is no admin/review-heavy content in first viewport.
- Landing page explains pain, preview, trust, audience fit, and CTA.
- `/brief` still shows the dashboard with filters and live digest data.

---

## Self-Review

Spec coverage:
- Roast issue “dashboard is not landing page”: Task 1 and Task 3 split `/` and `/brief`.
- Better headline and CTA: Task 2 `LandingHero`.
- Morning pain and before/after: Task 2 `MorningPain`.
- Today’s briefing preview: Task 2 `BriefPreview`.
- Source trust: Task 2 `TrustSection`.
- Who it is for/not for: Task 2 `WhoItsFor`.
- Internal/admin nav de-emphasis: Task 4 points product links to `/brief`; admin remains available but not root content.
- Metadata/docs: Task 5.
- Verification: Task 6.

Known limits:
- No email capture/waitlist form in this pass. The current primary conversion is reading today’s brief.
- No analytics events in this pass.
- No A/B test framework in this pass.
