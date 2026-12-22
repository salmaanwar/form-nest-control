import { addDays, format, parseISO } from "date-fns";
import { formatDateWithYear, formatDateWithoutYear } from "@/lib/date-format";
import type { FormTemplate, FormVersion } from "./types";

/** Today as yyyy-MM-dd in UTC, the clock the app shows. */
export const todayIso = () => new Date().toISOString().slice(0, 10);

export const shiftIso = (iso: string, by: number) =>
  format(addDays(parseISO(iso), by), "yyyy-MM-dd");

/** The latest version that has started, or the first one when none has. */
export function currentVersion(form: FormTemplate, today = todayIso()): FormVersion {
  const started = form.versions.filter((v) => v.start <= today);
  const version = started[started.length - 1] ?? form.versions[0];
  if (!version) throw new Error(`Form ${form.id} has no versions`);
  return version;
}

export type VersionState = "current" | "upcoming" | "old";

export function versionState(
  form: FormTemplate,
  version: FormVersion,
  today = todayIso(),
): VersionState {
  const current = currentVersion(form, today).number;
  if (version.number === current) return "current";
  return version.number > current ? "upcoming" : "old";
}

export function versionLabel(form: FormTemplate, version: FormVersion) {
  const state = versionState(form, version);
  return state === "old" ? `v${version.number}` : `v${version.number} · ${state}`;
}

export const latestVersion = (form: FormTemplate) =>
  form.versions[form.versions.length - 1] ?? currentVersion(form);

/** Active only while today is inside the effective dates. */
export const isActive = (v: FormVersion, today = todayIso()) =>
  v.start <= today && (v.end === "" || v.end >= today);

export const totalSubmissions = (form: FormTemplate) =>
  form.versions.reduce((sum, v) => sum + v.submissions, 0);

/** "20 Aug – 31 Dec, 2026"; the year is written twice only when it changes. */
export function rangeText(start: string, end: string) {
  const sameYear = start.slice(0, 4) === end.slice(0, 4);
  return `${sameYear ? formatDateWithoutYear(start) : formatDateWithYear(start)} – ${formatDateWithYear(end)}`;
}

export const submissionsText = (n: number) => `${n} ${n === 1 ? "submission" : "submissions"}`;
export const submittedText = (n: number) => `${n} submitted ${n === 1 ? "form" : "forms"}`;
