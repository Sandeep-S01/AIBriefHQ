import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Check, ExternalLink, LogOut, X } from "lucide-react";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionValue,
  isAdminEnabled,
  isAdminSessionValid,
  isAdminTokenValid,
} from "@/src/lib/ai-intelligence/admin-auth";
import { getReviewDecisions, saveReviewDecision } from "@/src/lib/ai-intelligence/review-store";
import { readDailyDigest } from "@/src/lib/ai-intelligence/store";

export const dynamic = "force-dynamic";

async function requireAdminSession() {
  const cookieStore = await cookies();
  const session = cookieStore.get(ADMIN_COOKIE_NAME)?.value;

  if (!isAdminSessionValid(session)) {
    throw new Error("Unauthorized");
  }
}

async function loginAdmin(formData: FormData) {
  "use server";

  const token = String(formData.get("adminToken") || "");

  if (!isAdminTokenValid(token)) {
    redirect("/admin/review?error=invalid-token");
  }

  const expectedToken = process.env.ADMIN_TOKEN;
  if (expectedToken) {
    const cookieStore = await cookies();
    cookieStore.set(ADMIN_COOKIE_NAME, createAdminSessionValue(expectedToken), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/admin",
      maxAge: 60 * 60 * 8,
    });
  }

  redirect("/admin/review");
}

async function logoutAdmin() {
  "use server";

  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  redirect("/admin/review");
}

async function reviewItem(formData: FormData) {
  "use server";

  const id = String(formData.get("id") || "");
  const type = String(formData.get("type") || "") as "trend" | "prompt" | "tool" | "keyword";
  const status = String(formData.get("status") || "") as "approved" | "rejected";
  const note = String(formData.get("note") || "");
  const titleOverride = String(formData.get("titleOverride") || "").trim();
  const descriptionOverride = String(formData.get("descriptionOverride") || "").trim();

  await requireAdminSession();

  if (!id || !type || !["approved", "rejected"].includes(status)) {
    return;
  }

  await saveReviewDecision({
    id,
    type,
    status,
    note,
    titleOverride: titleOverride || undefined,
    descriptionOverride: descriptionOverride || undefined,
  });
  revalidatePath("/admin/review");
  revalidatePath("/");
}

export default async function ReviewQueuePage(props: PageProps<"/admin/review">) {
  const searchParams = await props.searchParams;
  const cookieStore = await cookies();
  const isAuthorized = isAdminSessionValid(cookieStore.get(ADMIN_COOKIE_NAME)?.value);
  const authError = typeof searchParams.error === "string" ? searchParams.error : "";

  if (isAdminEnabled() && !isAuthorized) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
          <Link href="/" className="text-sm font-medium text-[#1d4ed8] hover:text-[#173ea7]">
            Back to AIBriefHQ
          </Link>
          <section className="mt-6 rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Admin</p>
            <h1 className="mt-2 text-[28px] font-semibold tracking-tight text-slate-950">Sign in to review queue</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Enter the admin token configured in the deployment environment. The token is stored as an HTTP-only session
              cookie after login.
            </p>
            {authError === "invalid-token" ? (
              <p className="mt-3 rounded-md border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                Invalid admin token.
              </p>
            ) : null}
            <form action={loginAdmin} className="mt-5 grid gap-3">
              <label className="block">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Admin token</span>
                <input
                  name="adminToken"
                  type="password"
                  required
                  className="mt-1 h-10 w-full rounded-md border border-slate-200 px-3 text-sm outline-none focus:border-[#2563eb]"
                />
              </label>
              <button type="submit" className="inline-flex h-10 items-center justify-center rounded-md bg-[#2563eb] px-4 text-sm font-medium text-white shadow-sm shadow-blue-600/20 hover:bg-[#1d4ed8]">
                Sign in
              </button>
            </form>
          </section>
        </div>
      </main>
    );
  }

  const digest = await readDailyDigest();
  const decisions = await getReviewDecisions();
  const items = [
    ...digest.trends.map((item) => ({
      id: item.id,
      type: "trend" as const,
      title: item.title,
      description: item.summary,
      href: `/trends/${encodeURIComponent(item.id)}`,
    })),
    ...digest.promptTips.map((item) => ({
      id: item.id,
      type: "prompt" as const,
      title: item.title,
      description: item.pattern,
      href: "/#prompts",
    })),
    ...digest.tools.map((item) => ({
      id: item.id,
      type: "tool" as const,
      title: item.name,
      description: item.bestFor,
      href: `/tools/${encodeURIComponent(item.id)}`,
    })),
    ...digest.keywords.map((item) => ({
      id: item.id,
      type: "keyword" as const,
      title: item.keyword,
      description: item.meaning,
      href: `/keywords/${encodeURIComponent(item.id)}`,
    })),
  ];

  const pendingCount = items.filter((item) => !decisions[item.id] || decisions[item.id].status === "pending").length;

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="px-4 py-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Admin</p>
          <h1 className="mt-1 text-[28px] font-semibold tracking-tight text-slate-950">Review queue</h1>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">
            Approve or reject generated trends, prompt tips, tool guidance, and keyword definitions before relying on them.
          </p>
          {isAdminEnabled() && (
            <form action={logoutAdmin} className="mt-3">
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </button>
            </form>
          )}
        </div>
      </header>

      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <section className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-sm text-slate-500">Total items</p>
            <p className="mt-3 text-2xl font-semibold text-slate-950">{items.length}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-sm text-slate-500">Pending</p>
            <p className="mt-3 text-2xl font-semibold text-slate-950">{pendingCount}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-sm text-slate-500">Digest date</p>
            <p className="mt-3 text-2xl font-semibold text-slate-950">{digest.date}</p>
          </div>
        </section>

        <section className="mt-6 rounded-lg border border-slate-200 bg-white">
          <div className="divide-y divide-slate-200">
            {items.map((item) => {
              const decision = decisions[item.id];
              const status = decision?.status || "pending";
              return (
                <article key={item.id} className="p-4">
                  <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_160px_360px] xl:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium capitalize text-slate-600">
                          {item.type}
                        </span>
                        <span
                          className={`rounded-full px-2 py-1 text-xs font-medium capitalize ring-1 ${
                            status === "approved"
                              ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                              : status === "rejected"
                                ? "bg-rose-50 text-rose-700 ring-rose-200"
                                : "bg-amber-50 text-amber-700 ring-amber-200"
                          }`}
                        >
                          {status}
                        </span>
                      </div>
                      <h2 className="mt-2 text-base font-semibold text-slate-950">{item.title}</h2>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
                      {decision?.note && (
                        <p className="mt-2 text-sm leading-6 text-slate-500">Review note: {decision.note}</p>
                      )}
                    </div>
                    <Link
                      href={item.href}
                      className="inline-flex w-fit items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700"
                    >
                      Inspect
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <form action={reviewItem} className="grid gap-2">
                      <input type="hidden" name="id" value={item.id} />
                      <input type="hidden" name="type" value={item.type} />
                      <input
                        name="titleOverride"
                        defaultValue={decision?.titleOverride || item.title}
                        aria-label="Edited title"
                        className="h-10 rounded-md border border-slate-200 px-3 text-sm outline-none focus:border-[#2563eb]"
                      />
                      <input
                        name="descriptionOverride"
                        defaultValue={decision?.descriptionOverride || item.description}
                        aria-label="Edited description"
                        className="h-10 rounded-md border border-slate-200 px-3 text-sm outline-none focus:border-[#2563eb]"
                      />
                      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
                        <input
                          name="note"
                          placeholder="Optional review note"
                          defaultValue={decision?.note || ""}
                          className="h-10 rounded-md border border-slate-200 px-3 text-sm outline-none focus:border-[#2563eb]"
                        />
                        <button
                          type="submit"
                          name="status"
                          value="approved"
                          className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-emerald-700 px-3 text-sm font-medium text-white"
                        >
                          <Check className="h-4 w-4" aria-hidden="true" />
                          Approve
                        </button>
                        <button
                          type="submit"
                          name="status"
                          value="rejected"
                          className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-rose-200 px-3 text-sm font-medium text-rose-700"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                          Reject
                        </button>
                      </div>
                    </form>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
