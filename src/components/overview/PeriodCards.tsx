import { useMemo, useState, type ReactNode } from "react";
import { Pick } from "@/components/ds/Pick";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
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

/** A card with its own filter in the top right corner. */
function PeriodCard({
  title,
  note,
  filter,
  children,
}: {
  title: string;
  note: string;
  filter: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex min-w-0 flex-col rounded-2xl bg-card p-6">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-medium">{title}</h3>
          <p className="text-xs text-muted-foreground">{note}</p>
        </div>
        <div className="w-[140px] shrink-0">{filter}</div>
      </div>
      {children}
    </section>
  );
}

function useMonth(title: string) {
  const [month, setMonth] = useState(CURRENT_MONTH);
  return {
    month: Number(month),
    filter: <Pick label={`Month, ${title}`} value={month} onChange={setMonth} options={MONTHS} />,
  };
}

const None = ({ children }: { children: ReactNode }) => (
  <p className="m-auto py-8 text-sm text-subtitle">{children}</p>
);

export function OnTimeCard() {
  const title = "On-time submission rate";
  const { month, filter } = useMonth(title);
  const { total, ok, late, missing } = useMemo(() => onTime(month), [month]);
  const parts = [
    { label: "Submitted on time", count: ok, color: "var(--chart-3)" },
    { label: "Submitted · Overdue", count: late, color: "var(--chart-1)" },
    { label: "Still not submitted", count: missing, color: "var(--chart-5)" },
  ];
  return (
    <PeriodCard title={title} note="Forms whose due date passed in this month" filter={filter}>
      {total ? (
        <>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-subtitle">
              {ok} of {total} forms on time
            </p>
            <p className="text-[32px] font-semibold leading-10">{percent(ok, total)}%</p>
          </div>
          <div aria-hidden className="my-4 flex h-5 gap-0.5 overflow-hidden rounded-md">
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
        </>
      ) : (
        <None>No forms were due in this month.</None>
      )}
    </PeriodCard>
  );
}

export function LateByCard({ by, title }: { by: "category" | "sector"; title: string }) {
  const { month, filter } = useMonth(title);
  const groups = useMemo(() => lateBy(by, month), [by, month]);
  const more = groups.length > 5 ? ` · top 5 of ${groups.length}` : "";
  return (
    <PeriodCard title={title} note={`Highest late rate first${more}`} filter={filter}>
      {groups.length ? (
        <ul className="space-y-3 text-sm">
          {groups.slice(0, 5).map((g) => (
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
        <None>No forms were due in this month.</None>
      )}
    </PeriodCard>
  );
}

export function RateByMonthCard() {
  const [year, setYear] = useState(YEARS[0] ?? "");
  const rates = useMemo(() => ratesOf(year), [year]);
  return (
    <PeriodCard
      title="On-time rate by month"
      note="Each month of the selected year"
      filter={
        <Pick label="Year, On-time rate by month" value={year} onChange={setYear} options={YEARS} />
      }
    >
      <RateChart rates={rates} year={year} />
    </PeriodCard>
  );
}

/** Lines are drawn in a stretched SVG, dots and texts in HTML, so nothing gets distorted at any width. */
function RateChart({ rates, year }: { rates: MonthRate[]; year: string }) {
  const x = (i: number) => (rates.length < 2 ? 50 : 4 + (i * 92) / (rates.length - 1));
  const last = rates.length - 1;
  const forecast = rates[last]?.forecast ? rates[last] : undefined;
  const zone = last > 0 ? x(last - 1) + 2 : 0;
  return (
    <div className="flex min-h-[190px] flex-1 gap-2 pt-4 text-xs text-muted-foreground">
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
        <div
          role="img"
          className="absolute inset-0"
          aria-label={`On-time rate in ${year}: ${rates
            .map((r) => `${r.month} ${r.rate}%${r.forecast ? " (forecast)" : ""}`)
            .join(", ")}`}
        >
          <svg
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
            {rates.slice(1).map((r, i) => (
              <path
                key={r.month}
                d={`M${x(i)} ${100 - (rates[i]?.rate ?? 0)}L${x(i + 1)} ${100 - r.rate}`}
                stroke="var(--primary)"
                strokeWidth={2}
                vectorEffect="non-scaling-stroke"
                {...(r.forecast ? { strokeDasharray: "4 4" } : {})}
              />
            ))}
          </svg>
          {rates.map((r, i) => (
            <div key={r.month} aria-hidden>
              <span
                className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary"
                style={{
                  left: `${x(i)}%`,
                  top: `${100 - r.rate}%`,
                  background: r.forecast ? "var(--card)" : "var(--primary)",
                }}
              />
              <span
                className="absolute -translate-x-1/2 font-medium tabular-nums text-foreground max-sm:text-[10px]"
                style={{ left: `${x(i)}%`, top: `calc(${100 - r.rate}% - 26px)` }}
              >
                {r.rate}%
              </span>
              <span
                className="absolute top-full mt-2 -translate-x-1/2 max-sm:text-[10px]"
                style={{ left: `${x(i)}%` }}
              >
                {r.month}
              </span>
            </div>
          ))}
        </div>
        {forecast && (
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger
                aria-label={`${forecast.month} ${year}, forecast`}
                className="absolute inset-y-0 right-0 cursor-default rounded-md"
                style={{ left: `${zone}%` }}
              />
              <TooltipContent
                align="end"
                sideOffset={-60}
                side="bottom"
                className="max-w-[270px] border border-modal-border bg-modal-bg text-foreground"
              >
                <p className="font-medium text-primary">
                  {forecast.month} {year} · Forecast
                </p>
                The month isn’t finished, so this can still change.
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </div>
    </div>
  );
}
