import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "@/lib/icons";
import { cn } from "@/lib/utils";

/** Slice a list into pages. The page never goes past the last one when the list gets shorter. */
export function usePagination<T>(items: T[], pageSize = 10) {
  const [wanted, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(wanted, pageCount);
  const pageItems = useMemo(
    () => items.slice((page - 1) * pageSize, page * pageSize),
    [items, page, pageSize],
  );
  return { page, setPage, pageCount, pageSize, total: items.length, pageItems };
}

function visiblePages(page: number, pageCount: number): (number | "…")[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1);
  const start = Math.max(2, page - 1);
  const end = Math.min(pageCount - 1, page + 1);
  const middle = Array.from({ length: end - start + 1 }, (_, i) => start + i);
  return [
    1,
    ...(start > 2 ? (["…"] as const) : []),
    ...middle,
    ...(end < pageCount - 1 ? (["…"] as const) : []),
    pageCount,
  ];
}

/** NERA Pagination: "Showing 1 to 5 of 10 forms" + 24 px page items. Shown for a single page too. */
export function TablePagination({
  page,
  setPage,
  pageCount,
  pageSize,
  total,
  itemLabel = "items",
  className,
}: {
  page: number;
  setPage: (page: number) => void;
  pageCount: number;
  pageSize: number;
  total: number;
  itemLabel?: string;
  className?: string;
}) {
  if (total === 0) return null;
  const arrow =
    "grid size-6 place-items-center rounded-md text-primary disabled:text-muted-foreground disabled:opacity-60";
  return (
    <nav
      aria-label="Pages"
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 text-sm text-subtitle",
        className,
      )}
    >
      <span className="tabular-nums">
        Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, total)} of {total}{" "}
        {itemLabel}
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Previous page"
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
          className={arrow}
        >
          <ChevronLeft size={20} />
        </button>
        {visiblePages(page, pageCount).map((p, i) =>
          p === "…" ? (
            <span key={`gap-${i}`}>…</span>
          ) : (
            <button
              key={p}
              type="button"
              aria-label={`Page ${p}`}
              aria-current={p === page ? "page" : undefined}
              onClick={() => setPage(p)}
              className={cn(
                "h-6 min-w-6 rounded-md px-1 tabular-nums",
                p === page ? "bg-primary text-primary-foreground" : "hover:bg-secondary",
              )}
            >
              {p}
            </button>
          ),
        )}
        <button
          type="button"
          aria-label="Next page"
          disabled={page >= pageCount}
          onClick={() => setPage(page + 1)}
          className={arrow}
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </nav>
  );
}
