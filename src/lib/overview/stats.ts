import { formatDateTime, formatDateWithYear } from "@/lib/date-format";
import { DAY, HOUR, NOW, PAST, type OverviewForm, type OverviewJob } from "./data";

export type GroupKey =
  "overdue-before" | "overdue-after" | "blocked" | "completed" | "soon-before" | "soon-after";

export const TABS = [
  {
    key: "overdue",
    label: "Overdue forms",
    statusHead: "Job status",
    formHead: "Overdue form",
    unit: "forms",
    empty: "No overdue forms here.",
    groups: ["overdue-before", "overdue-after"],
  },
  {
    key: "jobs",
    label: "Jobs affected",
    statusHead: "Job status",
    formHead: "Missing form",
    unit: "jobs",
    empty: "No jobs are affected by missing forms.",
    groups: ["blocked", "completed"],
  },
  {
    key: "soon",
    label: "Due soon",
    statusHead: "Form status",
    formHead: "Form",
    unit: "forms",
    empty: "No forms here are due in the next 7 days.",
    groups: ["soon-before", "soon-after"],
  },
] as const satisfies readonly { groups: readonly GroupKey[]; [k: string]: unknown }[];

export const GROUPS: Record<GroupKey, { label: string; description: string }> = {
  "overdue-before": {
    label: "Before schedule",
    description: "Due before or at the schedule start, and still not submitted.",
  },
  "overdue-after": {
    label: "After schedule",
    description: "Due at the schedule end or later (+ X days), and still not submitted.",
  },
  blocked: {
    label: "Jobs blocked",
    description:
      "The schedule ended, but a required form is missing, so the job can’t be completed.",
  },
  completed: {
    label: "Completed with Overdue",
    description: "The job was completed, but a form is still missing after schedule end + X days.",
  },
  "soon-before": {
    label: "Before schedule",
    description: "Due in the next 7 days, before or at the schedule start.",
  },
  "soon-after": {
    label: "After schedule",
    description: "Due in the next 7 days, at the schedule end or after it (+ X days).",
  },
};

export interface NowRow {
  job: OverviewJob;
  forms: OverviewForm[];
  badge: ["success" | "pending" | "neutral" | "danger" | "active", string];
}

/** Dates here are UTC, and the shared formatters read a plain date and time as is. */
const plain = (t: number) => new Date(t).toISOString().slice(0, 16);
export const dateTime = (t: number) => formatDateTime(plain(t));

const isLive = (f: OverviewForm) => f.job.status !== "Canceled" && f.job.status !== "Postponed";
const isBlocking = (f: OverviewForm) =>
  !f.submitted &&
  f.template.completion === "blocks" &&
  f.job.status !== "Completed" &&
  f.job.end < NOW;
const isMissingAfterCompletion = (f: OverviewForm) =>
  f.template.completion === "after" &&
  f.job.status === "Completed" &&
  f.job.end + (f.template.afterDays ?? 0) * DAY < NOW;

function badge(group: GroupKey, f: OverviewForm): NowRow["badge"] {
  if (group === "completed") return ["pending", "Completed with Overdue"];
  if (group === "soon-before" || group === "soon-after")
    return f.opens <= NOW
      ? ["pending", "Pending"]
      : ["neutral", `Opens ${formatDateWithYear(plain(f.opens))}`];
  if (group === "blocked" || f.job.forms.some(isBlocking)) return ["danger", "Blocked"];
  return f.job.status === "Completed" ? ["neutral", "Completed"] : ["active", "Active"];
}

/** The six lists of Right now. In the two job lists, a job has one row with all its missing forms. */
export function rightNow(forms: OverviewForm[]): Record<GroupKey, NowRow[]> {
  const rows: Record<GroupKey, NowRow[]> = {
    "overdue-before": [],
    "overdue-after": [],
    blocked: [],
    completed: [],
    "soon-before": [],
    "soon-after": [],
  };
  const add = (group: GroupKey, f: OverviewForm) =>
    rows[group].push({ job: f.job, forms: [f], badge: badge(group, f) });
  const addToJob = (group: GroupKey, f: OverviewForm) => {
    const row = rows[group].find((r) => r.job === f.job);
    if (row) row.forms.push(f);
    else add(group, f);
  };
  const endOfWeek = Math.floor(NOW / DAY) * DAY + 8 * DAY;
  const open = forms
    .filter((f) => isLive(f) && !f.submitted && f.due && f.due < endOfWeek)
    .sort((a, b) => (a.due ?? 0) - (b.due ?? 0));
  for (const f of open) {
    const due = f.due ?? 0;
    const side = due <= f.job.start ? "before" : "after";
    if (due >= NOW) {
      add(`soon-${side}`, f);
      continue;
    }
    add(`overdue-${side}`, f);
    if (isMissingAfterCompletion(f)) addToJob("completed", f);
    else if (isBlocking(f)) addToJob("blocked", f);
  }
  rows.blocked.sort((a, b) => a.job.end - b.job.end);
  rows.completed.sort((a, b) => a.job.completedAt - b.job.completedAt);
  return rows;
}

function span(ms: number) {
  const inDays = ms >= DAY;
  const n = Math.max(1, Math.floor(ms / (inDays ? DAY : HOUR)));
  return `${n} ${inDays ? "day" : "hour"}${n === 1 ? "" : "s"}`;
}
export const timing = (due: number) =>
  due < NOW ? `${span(NOW - due)} overdue` : `In ${span(due - NOW)}`;

export const percent = (part: number, whole: number) => Math.round((part / whole) * 100);

const YEAR = new Date(NOW).getUTCFullYear();
const THIS_MONTH = new Date(NOW).getUTCMonth();
const MONTH_NAMES = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
/** Months the filters offer: this year, up to the current one. The value is the month's index. */
export const MONTHS = MONTH_NAMES.slice(0, THIS_MONTH + 1).map((m, i) => ({
  value: String(i),
  label: `${m} ${YEAR}`,
}));
export const CURRENT_MONTH = THIS_MONTH;
export const YEARS = [String(YEAR), ...Object.keys(PAST).sort((a, b) => Number(b) - Number(a))];

/** Forms whose due date passed in the month. Forms of canceled and postponed jobs never count. */
function dueIn(month: number, forms: OverviewForm[]) {
  const from = Date.UTC(YEAR, month, 1);
  const to = Date.UTC(YEAR, month + 1, 1);
  return forms.filter(
    (f) => f.due && f.due >= from && f.due < to && f.due < NOW && (f.submitted || isLive(f)),
  );
}

const isOnTime = (f: OverviewForm) => !!f.submitted && !!f.due && f.submitted <= f.due;

export function onTime(month: number, forms: OverviewForm[]) {
  const due = dueIn(month, forms);
  const ok = due.filter(isOnTime).length;
  const missing = due.filter((f) => !f.submitted).length;
  return { total: due.length, ok, late: due.length - ok - missing, missing };
}

export interface LateGroup {
  name: string;
  late: number;
  total: number;
}

/** Late forms per category or sector, highest rate first. */
export function lateBy(
  key: "category" | "sector",
  month: number,
  forms: OverviewForm[],
): LateGroup[] {
  const groups = new Map<string, LateGroup>();
  for (const f of dueIn(month, forms)) {
    const name = f.job[key];
    const g = groups.get(name) ?? { name, late: 0, total: 0 };
    g.total += 1;
    if (!isOnTime(f)) g.late += 1;
    groups.set(name, g);
  }
  return [...groups.values()].sort(
    (a, b) =>
      b.late / b.total - a.late / a.total || b.late - a.late || a.name.localeCompare(b.name),
  );
}

export interface MonthRate {
  month: string;
  total: number;
  ok: number;
  /** Null when no due date has passed in the month. */
  rate: number | null;
  unfinished: boolean;
}

/** January to December. */
export function ratesOf(year: string, forms: OverviewForm[]): MonthRate[] {
  const past = forms.length ? PAST[year] : undefined;
  return MONTH_NAMES.map((month, i) => {
    const thisYear = year === String(YEAR) ? onTime(i, forms) : { total: 0, ok: 0 };
    const [total, ok] = past?.[i] ?? [thisYear.total, thisYear.ok];
    return {
      month,
      total,
      ok,
      rate: total ? percent(ok, total) : null,
      unfinished: year === String(YEAR) && i === THIS_MONTH,
    };
  });
}
