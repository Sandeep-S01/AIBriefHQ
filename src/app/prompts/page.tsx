import { ArrowLeft, BookOpenText, BrainCircuit, Filter, Search, Sparkles, Wrench } from "lucide-react";
import Link from "next/link";
import CopyPromptButton from "@/src/components/CopyPromptButton";
import { readReviewAwareDigest } from "@/src/lib/ai-intelligence/apply-reviews";
import { createPromptPowerLibrary, filterPromptPowerLibrary } from "@/src/lib/ai-intelligence/prompt-library";
import { readDailyDigest } from "@/src/lib/ai-intelligence/store";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function PromptLibraryPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const digest = await readReviewAwareDigest(await readDailyDigest());
  const library = createPromptPowerLibrary({ digest });
  const filters = {
    q: firstParam(params.q) || "",
    tool: firstParam(params.tool) || "all",
    category: firstParam(params.category) || "all",
  };
  const filtered = filterPromptPowerLibrary(library, filters);

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="px-4 py-6 sm:px-6 lg:px-8">
          <Link href="/brief" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#1d4ed8]">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to brief
          </Link>
          <div className="mt-5 grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-end">
            <div>
              <p className="text-sm font-medium text-[#1d4ed8]">Prompt power library</p>
              <h1 className="mt-2 max-w-4xl text-[32px] font-semibold tracking-tight text-slate-950">
                Copy stronger prompts for the AI tool you are using.
              </h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
                Tool-specific power prompts plus prompt modifiers for structure, analysis, persona, constraints,
                creativity, coding, and research.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <Sparkles className="h-4 w-4 text-[#2563eb]" aria-hidden="true" />
                <p className="mt-2 text-2xl font-semibold text-slate-950">{library.toolPrompts.length}</p>
                <p className="text-xs text-slate-500">Tool prompts</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <BookOpenText className="h-4 w-4 text-slate-500" aria-hidden="true" />
                <p className="mt-2 text-2xl font-semibold text-slate-950">{library.modifierCategories.length}</p>
                <p className="text-xs text-slate-500">Categories</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <Wrench className="h-4 w-4 text-slate-500" aria-hidden="true" />
                <p className="mt-2 text-2xl font-semibold text-slate-950">
                  {library.modifierCategories.reduce((count, category) => count + category.keywords.length, 0)}
                </p>
                <p className="text-xs text-slate-500">Modifiers</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 p-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-950">Find the right prompt</h2>
            </div>
          </div>
          <form className="grid gap-3 p-4 lg:grid-cols-[minmax(260px,1fr)_220px_240px_auto]" action="/prompts">
            <label className="block">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Search</span>
              <div className="mt-1 flex h-10 items-center gap-2 rounded-md border border-slate-200 px-3">
                <Search className="h-4 w-4 text-slate-400" aria-hidden="true" />
                <input
                  name="q"
                  defaultValue={filters.q}
                  placeholder="coding, research, structure..."
                  className="min-w-0 flex-1 bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400"
                />
              </div>
            </label>
            <label className="block">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Tool</span>
              <select name="tool" defaultValue={filters.tool} className="mt-1 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-950">
                <option value="all">All tools</option>
                {library.toolPrompts.map((prompt) => (
                  <option key={prompt.tool} value={prompt.tool}>
                    {prompt.tool}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Modifier category</span>
              <select name="category" defaultValue={filters.category} className="mt-1 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-950">
                <option value="all">All categories</option>
                {library.modifierCategories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.title}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex items-end gap-2">
              <button type="submit" className="inline-flex h-10 items-center justify-center rounded-md bg-[#2563eb] px-4 text-sm font-medium text-white shadow-sm shadow-blue-600/20 hover:bg-[#1d4ed8]">
                Apply
              </button>
              <Link href="/prompts" className="inline-flex h-10 items-center justify-center rounded-md border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
                Reset
              </Link>
            </div>
          </form>
        </section>

        <section className="mt-6 grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
          <div className="min-w-0 space-y-4">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-slate-950">Most powerful prompts by tool</h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                These prompts are designed as reusable starting points. Replace bracketed text with your task context.
              </p>
            </div>

            {filtered.toolPrompts.length ? (
              filtered.toolPrompts.map((prompt) => (
                <article key={prompt.id} className="min-w-0 rounded-lg border border-slate-200 bg-white">
                  <div className="border-b border-slate-200 p-4">
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <BrainCircuit className="h-4 w-4 text-[#2563eb]" aria-hidden="true" />
                          <h3 className="text-base font-semibold text-slate-950">{prompt.tool}</h3>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-slate-600">{prompt.bestFor}</p>
                      </div>
                      <CopyPromptButton value={prompt.prompt} />
                    </div>
                  </div>
                  <div className="min-w-0 space-y-4 p-4">
                    <p className="break-words rounded-md border border-slate-200 bg-slate-50 p-3 text-sm leading-6 text-slate-700">
                      {prompt.prompt}
                    </p>
                    <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_260px]">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Why this is powerful</p>
                        <p className="mt-2 text-sm leading-6 text-slate-600">{prompt.whyPowerful}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {prompt.modifiers.map((modifierId) => {
                          const category = library.modifierCategories.find((item) => item.id === modifierId);
                          return category ? (
                            <span key={modifierId} className="h-fit rounded-full bg-[#eff5ff] px-2.5 py-1 text-xs font-medium text-[#173ea7] ring-1 ring-[#bcd3ff]">
                              {category.title}
                            </span>
                          ) : null;
                        })}
                      </div>
                    </div>
                    {prompt.sourceUrls.length ? (
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Related source</p>
                        <a href={prompt.sourceUrls[0]} target="_blank" rel="noreferrer" className="mt-2 block truncate text-sm font-medium text-[#1d4ed8] hover:text-[#173ea7]">
                          {prompt.sourceUrls[0]}
                        </a>
                      </div>
                    ) : null}
                  </div>
                </article>
              ))
            ) : (
              <p className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-500">
                No tool prompts match these filters.
              </p>
            )}
          </div>

          <aside className="min-w-0 space-y-4">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-slate-950">Power words and modifiers</h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Add these words to prompts when you need a specific thinking mode or output shape.
              </p>
            </div>

            {filtered.modifierCategories.length ? (
              filtered.modifierCategories.map((category) => (
                <section key={category.id} className="rounded-lg border border-slate-200 bg-white p-4">
                  <h3 className="text-sm font-semibold text-slate-950">{category.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{category.description}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {category.keywords.map((keyword) => (
                      <span key={keyword} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        {keyword}
                      </span>
                    ))}
                  </div>
                  <p className="mt-4 text-xs font-medium uppercase tracking-wide text-slate-500">Use when</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{category.useWhen}</p>
                  <p className="mt-3 rounded-md bg-slate-50 p-3 text-sm leading-6 text-slate-700">{category.example}</p>
                </section>
              ))
            ) : (
              <p className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-500">
                No modifier categories match these filters.
              </p>
            )}
          </aside>
        </section>
      </div>
    </main>
  );
}
