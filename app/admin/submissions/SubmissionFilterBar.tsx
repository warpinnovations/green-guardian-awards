"use client";

import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useRef, useTransition } from "react";
import { Search, ChevronDown, X, Loader2 } from "lucide-react";

const SELECT =
  "w-full cursor-pointer appearance-none truncate rounded-full py-2.5 pl-4 pr-10 text-base font-semibold text-forest outline-none transition focus:ring-4 focus:ring-gold/40 sm:w-60 sm:text-sm";

interface Props {
  categories: string[];
  classifications: string[];
  activeCategory: string;
  activeClassification: string;
  activeSearch: string;
}

export function SubmissionsFilterBar({
  categories,
  classifications,
  activeCategory,
  activeClassification,
  activeSearch,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const searchRef = useRef<HTMLInputElement>(null);

  // ─── Helpers ──────────────────────────────────────────────────────────────

  const buildHref = useCallback((overrides: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    Object.entries(overrides).forEach(([k, v]) => {
      if (v) params.set(k, v);
      else params.delete(k);
    });
    return `?${params.toString()}`;
  }, [searchParams]);

  // ─── Handlers ─────────────────────────────────────────────────────────────

  const handleSearch = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      startTransition(() => router.push(buildHref({ search: e.target.value })));
    },
    [buildHref, router]
  );

  const handleCategory = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      startTransition(() => router.push(buildHref({ category: e.target.value })));
    },
    [buildHref, router]
  );

  const handleClassification = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      startTransition(() => router.push(buildHref({ classification: e.target.value })));
    },
    [buildHref, router]
  );

  const handleClearAll = useCallback(() => {
    // The search box keeps its own text, so empty it by hand.
    if (searchRef.current) searchRef.current.value = "";
    startTransition(() => router.push("?"));
  }, [router]);

  const hasActiveFilters = !!activeCategory || !!activeClassification || !!activeSearch;

  return (
    <div className="relative z-10 mt-6 flex flex-wrap items-center gap-3">

      {/* Search */}
      <div className="relative w-full sm:w-auto sm:max-w-sm sm:flex-1">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-forest/50" />
        <input
          ref={searchRef}
          type="text"
          aria-label="Search submissions"
          placeholder="Search org, reference, email…"
          defaultValue={activeSearch}
          onChange={handleSearch}
          className="w-full rounded-full bg-white py-2.5 pl-11 pr-4 text-base font-medium text-forest outline-none transition placeholder:font-normal placeholder:text-ink/50 focus:ring-4 focus:ring-gold/40 sm:text-sm"
        />
      </div>

      {/* Category dropdown */}
      <div className="relative w-full sm:w-auto">
        <select
          aria-label="Category"
          value={activeCategory}
          onChange={handleCategory}
          className={`${SELECT} ${activeCategory ? "bg-gold" : "bg-white"}`}
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-forest/60" />
      </div>

      {/* Classification dropdown */}
      <div className="relative w-full sm:w-auto">
        <select
          aria-label="Classification"
          value={activeClassification}
          onChange={handleClassification}
          className={`${SELECT} ${activeClassification ? "bg-gold" : "bg-white"}`}
        >
          <option value="">All Classifications</option>
          {classifications.map((cls) => (
            <option key={cls} value={cls}>{cls}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-forest/60" />
      </div>

      {/* Clear filters */}
      {hasActiveFilters && (
        <button
          onClick={handleClearAll}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white/80 transition hover:border-gold hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
          Clear filters
        </button>
      )}

      {/* Pending spinner */}
      {isPending && <Loader2 className="h-4 w-4 animate-spin text-white/60" />}
    </div>
  );
}
