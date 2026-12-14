import Link from "next/link";
import { supabaseAdmin } from "@/app/lib/supabase/admin";
import { requireAdmin } from "@/app/lib/requireAdmin";
import {
  Mail,
  Phone,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Inbox,
} from "lucide-react";
import AdminHeader from "../AdminHeader";
import { SubmissionsFilterBar } from "./SubmissionFilterBar";

// ─── Constants ────────────────────────────────────────────────────────────────

const PAGE_SIZE = 10;

// ─── Types ────────────────────────────────────────────────────────────────────

type Submission = {
  id: string;
  created_at: string | null;
  reference_id: string;
  org_name: string;
  award_category: string;
  classification: string;
  full_name: string;
  email: string;
  contact_number: string;
};

type SearchParams = Promise<{
  page?: string;
  category?: string;
  classification?: string;
  search?: string;
}>;

// ─── Columns ──────────────────────────────────────────────────────────────────

const COLUMNS = ["Reference", "Organization", "Category", "Contact", "Submitted"];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function parsePage(raw: string | undefined): number {
  return Math.max(1, parseInt(raw ?? "1", 10));
}

function toRange(page: number): { from: number; to: number } {
  const from = (page - 1) * PAGE_SIZE;
  return { from, to: from + PAGE_SIZE - 1 };
}

function buildPageNumbers(current: number, total: number): (number | "...")[] {
  const pages = Array.from({ length: total }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === total || Math.abs(p - current) <= 1
  );
  return pages.reduce<(number | "...")[]>((acc, p, idx, arr) => {
    if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push("...");
    acc.push(p);
    return acc;
  }, []);
}

function distinct(values: (string | null)[]): string[] {
  return [...new Set(values.filter((v): v is string => !!v))];
}

function formatDay(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function formatTime(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

// ─── Supabase queries ─────────────────────────────────────────────────────────

async function fetchDistinctCategories(): Promise<string[]> {
  const { data } = await supabaseAdmin
    .from("bid_entries")
    .select("award_category")
    .order("award_category", { ascending: true });
  return distinct(data?.map((r) => r.award_category) ?? []);
}

async function fetchDistinctClassifications(): Promise<string[]> {
  const { data } = await supabaseAdmin
    .from("bid_entries")
    .select("classification")
    .order("classification", { ascending: true });
  return distinct(data?.map((r) => r.classification) ?? []);
}

async function fetchSubmissions({
  page,
  category,
  classification,
  search,
}: {
  page: number;
  category?: string;
  classification?: string;
  search?: string;
}) {
  const { from, to } = toRange(page);

  let query = supabaseAdmin
    .from("bid_entries")
    .select(
      "id, created_at, reference_id, org_name, award_category, classification, full_name, email, contact_number",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  if (category) query = query.eq("award_category", category);
  if (classification) query = query.eq("classification", classification);
  if (search) {
    // Quoted, so a comma or bracket typed in the box is not read as part of the filter.
    const term = `"%${search.replace(/[\\"]/g, "\\$&")}%"`;
    const columns = ["org_name", "reference_id", "full_name", "email"];
    query = query.or(columns.map((column) => `${column}.ilike.${term}`).join(","));
  }

  return query;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function TableHeader() {
  return (
    <thead className="bg-cream">
      <tr>
        {COLUMNS.map((label) => (
          <th key={label} className="px-5 py-4 text-left text-[11px] font-bold uppercase tracking-wider text-gold-ink">
            {label}
          </th>
        ))}
        <th className="px-5 py-4">
          <span className="sr-only">Action</span>
        </th>
      </tr>
    </thead>
  );
}

function TableRow({ row }: { row: Submission }) {
  return (
    <tr className="group border-t border-forest/8 align-top transition-colors hover:bg-cream/40">
      <td className="px-5 py-5">
        <span className="inline-block whitespace-nowrap rounded-lg border border-forest/10 bg-forest/5 px-2.5 py-1 font-mono text-xs font-semibold">
          {row.reference_id}
        </span>
      </td>

      <td className="max-w-64 px-5 py-5">
        <div className="text-[15px] font-semibold leading-snug wrap-anywhere">{row.org_name}</div>
        {row.classification && <div className="mt-1 text-xs text-ink/70">{row.classification}</div>}
      </td>

      <td className="max-w-64 px-5 py-5">
        <span className="inline-block rounded-xl bg-gold/15 px-3 py-1.5 text-xs font-semibold leading-relaxed">
          {row.award_category}
        </span>
      </td>

      <td className="px-5 py-5">
        <div className="text-sm font-medium">{row.full_name || "—"}</div>
        <div className="mt-1.5 flex items-center gap-2 text-xs text-ink/80">
          <Phone className="h-3.5 w-3.5 shrink-0 text-gold-ink" />
          {row.contact_number}
        </div>
        <div className="mt-1 flex items-center gap-2 text-xs text-ink/80">
          <Mail className="h-3.5 w-3.5 shrink-0 text-gold-ink" />
          <span className="max-w-52 truncate">{row.email || "—"}</span>
        </div>
      </td>

      <td className="whitespace-nowrap px-5 py-5">
        <div className="text-sm">{formatDay(row.created_at)}</div>
        <div className="mt-1 text-xs text-ink/60">{formatTime(row.created_at)}</div>
      </td>

      <td className="px-5 py-5 text-right">
        <Link
          href={`/admin/submissions/${row.id}`}
          className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2 text-sm font-semibold text-cream transition group-hover:bg-gold group-hover:text-forest"
        >
          View
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </td>
    </tr>
  );
}

function Pagination({
  currentPage,
  totalPages,
  searchParams,
}: {
  currentPage: number;
  totalPages: number;
  searchParams: Record<string, string>;
}) {
  function pageHref(p: number) {
    const params = new URLSearchParams({ ...searchParams, page: String(p) });
    return `?${params.toString()}`;
  }

  const pages = buildPageNumbers(currentPage, totalPages);
  const navBtn = "inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-white px-4 py-2 text-sm font-semibold";

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center gap-2">
      {currentPage > 1 ? (
        <Link href={pageHref(currentPage - 1)} className={`${navBtn} transition hover:border-gold`}>
          <ChevronLeft className="h-4 w-4" /> Previous
        </Link>
      ) : (
        <span className={`${navBtn} select-none opacity-40`}>
          <ChevronLeft className="h-4 w-4" /> Previous
        </span>
      )}

      <div className="flex flex-wrap items-center gap-1">
        {pages.map((p, idx) =>
          p === "..." ? (
            <span key={`ellipsis-${idx}`} className="select-none px-2 text-sm text-ink/50">…</span>
          ) : (
            <Link
              key={p}
              href={pageHref(p)}
              aria-current={p === currentPage ? "page" : undefined}
              className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition ${
                p === currentPage ? "bg-forest text-cream" : "border border-forest/15 bg-white hover:border-gold"
              }`}
            >
              {p}
            </Link>
          )
        )}
      </div>

      {currentPage < totalPages ? (
        <Link href={pageHref(currentPage + 1)} className={`${navBtn} transition hover:border-gold`}>
          Next <ChevronRight className="h-4 w-4" />
        </Link>
      ) : (
        <span className={`${navBtn} select-none opacity-40`}>
          Next <ChevronRight className="h-4 w-4" />
        </span>
      )}
    </nav>
  );
}

function SubmissionCard({ row }: { row: Submission }) {
  return (
    <li>
      <Link
        href={`/admin/submissions/${row.id}`}
        className="block h-full rounded-2xl border border-forest/10 bg-white p-4 shadow-sm transition hover:border-gold"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-semibold wrap-anywhere">{row.reference_id}</span>
          <span className="text-xs text-ink/60">
            {formatDay(row.created_at)} · {formatTime(row.created_at)}
          </span>
        </div>
        <div className="mt-3 font-semibold wrap-anywhere">{row.org_name}</div>
        {row.classification && <div className="text-xs text-ink/70">{row.classification}</div>}
        <span className="mt-2 inline-block rounded-xl bg-gold/15 px-3 py-1.5 text-xs font-semibold">
          {row.award_category}
        </span>
        <div className="mt-3 text-sm text-ink wrap-anywhere">
          {row.full_name || "—"}
          <div className="text-xs">{row.contact_number}</div>
          <div className="text-xs">{row.email || "—"}</div>
        </div>
        <div className="mt-3 flex items-center justify-end gap-1.5 text-sm font-semibold">
          View <ArrowRight className="h-4 w-4" />
        </div>
      </Link>
    </li>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

interface Props {
  searchParams: SearchParams;
}

export default async function AdminSubmissionsPage({ searchParams }: Props) {
  await requireAdmin();

  const { page: rawPage, category, classification, search } = await searchParams;

  const currentPage = parsePage(rawPage);
  const { from, to } = toRange(currentPage);

  // Fetch filter options and submissions in parallel
  const [categories, classifications, { data, error, count }] = await Promise.all([
    fetchDistinctCategories(),
    fetchDistinctClassifications(),
    fetchSubmissions({ page: currentPage, category, classification, search }),
  ]);

  if (error) return <div className="p-10 text-red-600">{error.message}</div>;

  const totalPages = count ? Math.ceil(count / PAGE_SIZE) : 0;

  // Carry active filters through pagination links
  const activeParams: Record<string, string> = {};
  if (category) activeParams.category = category;
  if (classification) activeParams.classification = classification;
  if (search) activeParams.search = search;

  return (
    <>
      <AdminHeader
        section="submissions"
        title="Submissions"
        aside={
          <div className="flex flex-wrap gap-2 text-sm font-semibold">
            <span className="rounded-full bg-forest/70 px-4 py-1.5">Total: {count ?? 0}</span>
            {count ? (
              <span className="rounded-full bg-forest/70 px-4 py-1.5">
                Page {currentPage} of {totalPages}
              </span>
            ) : null}
          </div>
        }
      >
        <SubmissionsFilterBar
          categories={categories}
          classifications={classifications}
          activeCategory={category ?? ""}
          activeClassification={classification ?? ""}
          activeSearch={search ?? ""}
        />
      </AdminHeader>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-10">
        {!count ? (
          <div className="rounded-[22px] border-t-4 border-gold bg-white p-8 text-center text-ink shadow-sm sm:p-16">
            <Inbox className="mx-auto mb-4 h-10 w-10 text-gold" />
            No submissions match your filters.
          </div>
        ) : (
          <>
            <ul className="grid gap-3 md:grid-cols-2 lg:hidden">
              {data?.map((row) => (
                <SubmissionCard key={row.id} row={row as Submission} />
              ))}
            </ul>

            <div className="hidden overflow-hidden rounded-[22px] border-t-4 border-gold bg-white shadow-[0_18px_44px_rgba(10,39,36,0.08)] lg:block">
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <TableHeader />
                  <tbody>
                    {data?.map((row) => (
                      <TableRow key={row.id} row={row as Submission} />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-ink/70">
                Showing {from + 1}–{Math.min(to + 1, count)} of {count} submissions
              </p>
              <Pagination currentPage={currentPage} totalPages={totalPages} searchParams={activeParams} />
            </div>
          </>
        )}
      </main>
    </>
  );
}
