import { useMemo, useState, type ReactNode } from "react";
import { Pick } from "@/components/ds/Pick";
import type { OverviewForm } from "@/lib/overview/data";
import {
  CURRENT_MONTH,
  lateBy,
  MONTHS,
  onTime,
  percent,
  ratesOf,
  YEARS,
  type MonthRate,
} from "@/lib/overview/stats";
import { cn } from "@/lib/utils";

const NONE_IN_MONTH = "No forms were due in this month.";

/** A card with its own filter, if it has one, in the top right corner. */
function PeriodCard({
  title,
  note,
  filter,
  children,
}: {
  title: string;
  note: string;
  filter?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex min-w-0 flex-col rounded-2xl bg-card p-6">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-medium">{title}</h3>
          <p className="text-xs text-muted-foreground">{note}</p>
        </div>
        {filter && <div className="w-[140px] shrink-0">{filter}</div>}
      </div>
      {children}
    </section>
  );
}

/** Always the current month. */
export function OnTimeCard({ forms }: { forms: OverviewForm[] }) {
  const { total, ok, late, missing } = useMemo(() => onTime(CURRENT_MONTH, forms), [forms]);
  const parts = [
    { label: "Submitted on time", count: ok, color: "var(--chart-3)" },
    { label: "Submitted · Overdue", count: late, color: "var(--chart-1)" },
    { label: "Still not submitted", count: missing, color: "var(--chart-5)" },
  ];
  return (
    <PeriodCard
      title="On-time submission rate"
      note={`Forms whose due date passed this month, ${MONTHS[CURRENT_MONTH]?.label ?? ""}`}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-subtitle">
          {total ? `${ok} of ${total} forms on time` : NONE_IN_MONTH}
        </p>
        <p className="text-[32px] font-semibold leading-10">
          {total ? `${percent(ok, total)}%` : "—"}
        </p>
      </div>
      <div
        aria-hidden
        className="my-4 flex h-5 shrink-0 gap-0.5 overflow-hidden rounded-md bg-secondary"
      >
        {parts
          .filter((p) => p.count)
          .map((p) => (
            <span key={p.label} style={{ flex: p.count, background: p.color }} />
          ))}
      </div>
      <ul className="space-y-1.5 text-sm">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center gap-2">
            <span aria-hidden className="size-2 rounded-full" style={{ background: p.color }} />
            <span className="flex-1 text-subtitle">{p.label}</span>
            <span className="font-medium tabular-nums">{p.count}</span>
          </li>
        ))}
      </ul>
    </PeriodCard>
  );
}

/** Lists every group, so the card grows with the data. */
export function LateByCard({
  by,
  title,
  forms,
}: {
  by: "category" | "sector";
  title: string;
  forms: OverviewForm[];
}) {
  const [month, setMonth] = useState(String(CURRENT_MONTH));
  const groups = useMemo(() => lateBy(by, Number(month), forms), [by, month, forms]);
  return (
    <PeriodCard
      title={title}
      note="Highest late rate first"
      filter={<Pick label={`Month, ${title}`} value={month} onChange={setMonth} options={MONTHS} />}
    >
      {groups.length ? (
        <ul className="space-y-3 text-sm">
          {groups.map((g) => (
            <li
              key={g.name}
              className="grid grid-cols-[minmax(0,1fr)_40px_56px] items-center gap-2 sm:grid-cols-[190px_minmax(0,1fr)_44px_60px]"
            >
              <span className="truncate text-subtitle max-sm:col-span-3" title={g.name}>
                {g.name}
              </span>
              <span aria-hidden className="h-3.5 overflow-hidden rounded-full bg-secondary">
                <span
                  className="block h-full rounded-full bg-primary"
                  style={{ width: `${(g.late / g.total) * 100}%` }}
                />
              </span>
              <span className="text-right font-medium tabular-nums">
                {percent(g.late, g.total)}%
              </span>
              <span className="text-xs tabular-nums text-muted-foreground">
                {g.late} of {g.total}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="m-auto py-8 text-sm text-subtitle">{NONE_IN_MONTH}</p>
      )}
    </PeriodCard>
  );
}

export function RateByMonthCard({ forms }: { forms: OverviewForm[] }) {
  const [year, setYear] = useState(YEARS[0] ?? "");
  const rates = useMemo(() => ratesOf(year, forms), [year, forms]);
  return (
    <PeriodCard
      title="On-time rate by month"
      note="Each month of the selected year"
      filter={
        <Pick label="Year, On-time rate by month" value={year} onChange={setYear} options={YEARS} />
      }
    >
      <RateChart key={year} rates={rates} year={year} />
    </PeriodCard>
  );
}

/** Lines are drawn in a stretched SVG, dots and texts in HTML, so nothing gets distorted at any width. */
function RateChart({ rates, year }: { rates: MonthRate[]; year: string }) {
  const [active, setActive] = useState<number | null>(null);
  const width = 100 / rates.length;
  const x = (i: number) => (i + 0.5) * width;
  const describe = (r: MonthRate) => `${r.month} ${year}: ${r.ok} of ${r.total} forms on time`;
  const empty = rates.every((r) => r.rate === null);
  const shown = active === null ? undefined : rates[active];
  return (
    <div className="flex flex-1 flex-col text-xs text-muted-foreground">
      <div className="flex min-h-[180px] flex-1 gap-2 pt-4">
        <div aria-hidden className="relative mb-6 w-9">
          {[100, 50, 0].map((v) => (
            <span
              key={v}
              className="absolute right-0 -translate-y-1/2 tabular-nums"
              style={{ top: `${100 - v}%` }}
            >
              {v}%
            </span>
          ))}
        </div>
        <div className="relative mb-6 min-w-0 flex-1">
          <svg
            aria-hidden
            className="absolute inset-0 size-full overflow-visible"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {[0, 50, 100].map((v) => (
              <path
                key={v}
                d={`M0 ${v}H100`}
                stroke="var(--border)"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {rates.map((r, i) => {
              const before = rates[i - 1]?.rate;
              if (r.rate === null || before === null || before === undefined) return null;
              return (
                <path
                  key={r.month}
                  d={`M${x(i - 1)} ${100 - before}L${x(i)} ${100 - r.rate}`}
                  stroke="var(--primary)"
                  strokeWidth={2}
                  vectorEffect="non-scaling-stroke"
                  {...(r.unfinished ? { strokeDasharray: "4 4" } : {})}
                />
              );
            })}
          </svg>
          {rates.map((r, i) => (
            <div key={r.month}>
              {r.rate !== null && (
                <>
                  <span
                    aria-hidden
                    className={cn(
                      "absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary",
                      active === i && "ring-4 ring-primary/30",
                    )}
                    style={{
                      left: `${x(i)}%`,
                      top: `${100 - r.rate}%`,
                      background: r.unfinished ? "var(--card)" : "var(--primary)",
                    }}
                  />
                  <span
                    aria-hidden
                    className="absolute -translate-x-1/2 font-medium tabular-nums text-foreground max-sm:text-[10px]"
                    style={{ left: `${x(i)}%`, top: `calc(${100 - r.rate}% - 26px)` }}
                  >
                    {r.rate}
                    <span className="max-sm:hidden">%</span>
                  </span>
                  <button
                    type="button"
                    aria-label={`${describe(r)}, ${r.rate}%`}
                    className="absolute inset-y-0 cursor-default rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    style={{ left: `${i * width}%`, width: `${width}%` }}
                    onMouseEnter={() => setActive(i)}
                    onMouseLeave={() => setActive(null)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                  />
                </>
              )}
              <span
                aria-hidden
                className="absolute top-full mt-2 -translate-x-1/2 max-sm:text-[10px]"
                style={{ left: `${x(i)}%` }}
              >
                {r.month[0]}
                <span className="max-sm:hidden">{r.month.slice(1)}</span>
              </span>
            </div>
          ))}
          {empty && (
            <p className="absolute inset-0 grid place-items-center text-sm text-subtitle">
              <span className="bg-card px-3 py-1">No forms were due in this year.</span>
            </p>
          )}
        </div>
      </div>
      {/* Always takes its line, so the card doesn't jump on hover. */}
      <p aria-hidden className="mt-2 h-5 text-center text-sm text-foreground">
        {shown && describe(shown)}
      </p>
    </div>
  );
}
