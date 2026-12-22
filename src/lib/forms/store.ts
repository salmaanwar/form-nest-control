import { useSyncExternalStore } from "react";
import { newId } from "./fields";
import { SAMPLE_FORMS } from "./sample-data";
import type { FormItem, FormTemplate } from "./types";
import type { FormDraft } from "./validate";
import { latestVersion, shiftIso } from "./versions";

/* Forms live in memory: a page reload brings the sample data back. */
let forms: FormTemplate[] = SAMPLE_FORMS;
const listeners = new Set<() => void>();

function setForms(next: FormTemplate[]) {
  forms = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const getForms = () => forms;
export const useForms = () => useSyncExternalStore(subscribe, getForms, () => SAMPLE_FORMS);
export const useForm = (id: string) => useForms().find((f) => f.id === id);

const details = (d: FormDraft) => ({
  name: d.name.trim(),
  systemType: d.systemType,
  maintenanceType: d.maintenanceType,
  systemModel: d.systemModel,
  settings: d.settings,
});

export function addForm(draft: FormDraft): FormTemplate {
  const form: FormTemplate = {
    id: newId("form"),
    ...details(draft),
    assignedJobs: 0,
    versions: [
      { number: 1, start: draft.start, end: draft.end, submissions: 0, items: draft.items },
    ],
  };
  setForms([form, ...forms]);
  return form;
}

/** Saves over the same version. */
export function saveForm(id: string, versionNumber: number, draft: FormDraft) {
  setForms(
    forms.map((f) =>
      f.id === id
        ? {
            ...f,
            ...details(draft),
            versions: f.versions.map((v) =>
              v.number === versionNumber
                ? { ...v, start: draft.start, end: draft.end, items: draft.items }
                : v.number === versionNumber - 1
                  ? { ...v, end: shiftIso(draft.start, -1) }
                  : v,
            ),
          }
        : f,
    ),
  );
}

/** Adds the next version; the one before it ends the day before the new one starts. */
export function addVersion(id: string, start: string, end: string, items: FormItem[]) {
  setForms(
    forms.map((f) => {
      if (f.id !== id) return f;
      const last = latestVersion(f);
      return {
        ...f,
        versions: [
          ...f.versions.map((v) =>
            v.number === last.number ? { ...v, end: shiftIso(start, -1) } : v,
          ),
          { number: last.number + 1, start, end, submissions: 0, items, previousEnd: last.end },
        ],
      };
    }),
  );
}

/** Removes the newest version and gives the one before it its old end date back. */
export function deleteLatestVersion(id: string) {
  setForms(
    forms.map((f) => {
      if (f.id !== id || f.versions.length < 2) return f;
      const removed = latestVersion(f);
      return {
        ...f,
        versions: f.versions
          .slice(0, -1)
          .map((v) =>
            v.number === removed.number - 1 ? { ...v, end: removed.previousEnd ?? "" } : v,
          ),
      };
    }),
  );
}

export const deleteForm = (id: string) => setForms(forms.filter((f) => f.id !== id));

/** Keeps the number of submitted forms of a version right when one is added or deleted. */
export function countSubmission(id: string, versionNumber: number, by: 1 | -1) {
  setForms(
    forms.map((f) =>
      f.id === id
        ? {
            ...f,
            versions: f.versions.map((v) =>
              v.number === versionNumber
                ? { ...v, submissions: Math.max(0, v.submissions + by) }
                : v,
            ),
          }
        : f,
    ),
  );
}
