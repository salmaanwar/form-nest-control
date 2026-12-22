import { addDays, format, parseISO } from "date-fns";
import { formatDateTime } from "@/lib/date-format";
import type { FormSettings } from "@/lib/forms/types";
import type { Job, JobForm } from "./types";

/** Now as yyyy-MM-ddTHH:mm in UTC, the clock the app shows. */
export const nowIso = () => new Date().toISOString().slice(0, 16);

const shift = (iso: string, days: number) =>
  format(addDays(parseISO(iso), days), "yyyy-MM-dd'T'HH:mm");

/** When the form opens and when it is due, from its settings. Empty = no date. */
export function formDates(job: Pick<Job, "start" | "end">, s: FormSettings) {
  const opens =
    s.opens === "on" ? job.start : s.opens === "duration" ? shift(job.start, -s.openDays) : "";
  if (s.opens === "duration")
    return { opens, due: s.overdue ? shift(opens, s.overdueDays) : job.start };
  if (s.completion === "blocks") return { opens, due: job.end };
  return { opens, due: s.completion === "after" ? shift(job.end, s.afterDays) : "" };
}

export type FillState = "submitted" | "late" | "none" | "early" | "overdue" | "completed-overdue";

/** Where a form stands: the badges and the banner on the fill page both follow it. */
export function fillState(
  job: Job,
  form: JobForm,
  settings: FormSettings,
  now = nowIso(),
): FillState {
  const { due } = formDates(job, settings);
  if (form.submittedAt) return due && form.submittedAt > due ? "late" : "submitted";
  if (due && now > due) return job.completed ? "completed-overdue" : "overdue";
  return now < job.start ? "early" : "none";
}

export const scheduleText = (job: Job) =>
  job.start.slice(0, 10) === job.end.slice(0, 10)
    ? `${formatDateTime(job.start)} – ${job.end.slice(11)}`
    : `${formatDateTime(job.start)} – ${formatDateTime(job.end)}`;
