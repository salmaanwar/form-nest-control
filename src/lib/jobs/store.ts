import { useMemo, useSyncExternalStore } from "react";
import type { Answers } from "@/lib/forms/answers";
import { countSubmission, getForms, useForms } from "@/lib/forms/store";
import type { FormTemplate, FormVersion } from "@/lib/forms/types";
import { sampleJobs } from "./sample-jobs";
import { nowIso } from "./status";
import type { Job, JobForm } from "./types";

/* Jobs live in memory, like the forms. Made on first use, because servers have no clock at start-up. */
let jobs: Job[] | null = null;
const listeners = new Set<() => void>();
const getJobs = () => (jobs ??= sampleJobs());

function setJobs(next: Job[]) {
  jobs = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const useJobs = () => useSyncExternalStore(subscribe, getJobs, getJobs);
export const useJob = (pm: string) => useJobs().find((j) => j.pm === pm);

const setForm = (pm: string, formId: string, change: Partial<JobForm>) =>
  setJobs(
    getJobs().map((j) =>
      j.pm === pm
        ? { ...j, forms: j.forms.map((f) => (f.formId === formId ? { ...f, ...change } : f)) }
        : j,
    ),
  );

const findForm = (pm: string, formId: string) =>
  getJobs()
    .find((j) => j.pm === pm)
    ?.forms.find((f) => f.formId === formId);

export function submitForm(pm: string, formId: string, answers: Answers) {
  const form = findForm(pm, formId);
  if (!form || form.submittedAt) return;
  setForm(pm, formId, { answers, submittedAt: nowIso() });
  countSubmission(formId, form.version, 1);
}

export const saveAnswers = (pm: string, formId: string, answers: Answers) =>
  setForm(pm, formId, { answers });

/** The form goes back to Not started on its job. */
export function deleteSubmission(pm: string, formId: string) {
  const form = findForm(pm, formId);
  if (!form?.submittedAt) return;
  setForm(pm, formId, { answers: {}, submittedAt: "" });
  countSubmission(formId, form.version, -1);
}

export const completeJob = (pm: string) =>
  setJobs(getJobs().map((j) => (j.pm === pm ? { ...j, completed: true } : j)));

export interface LinkedForm {
  job: Job;
  form: JobForm;
  template: FormTemplate;
  version: FormVersion;
}

/** The job's forms with their templates. A deleted template is no longer linked, so its form is gone too. */
export function linkedForms(job: Job, templates: FormTemplate[] = getForms()): LinkedForm[] {
  return job.forms.flatMap((form) => {
    const template = templates.find((t) => t.id === form.formId);
    const version = template?.versions.find((v) => v.number === form.version);
    return template && version ? [{ job, form, template, version }] : [];
  });
}

export function useLinkedForm(pm: string, formId: string): LinkedForm | undefined {
  const job = useJob(pm);
  const templates = useForms();
  return job && linkedForms(job, templates).find((l) => l.form.formId === formId);
}

/** Every submitted form, newest first. */
export function useSubmissions(): LinkedForm[] {
  const all = useJobs();
  const templates = useForms();
  return useMemo(
    () =>
      all
        .flatMap((j) => linkedForms(j, templates))
        .filter((l) => l.form.submittedAt)
        .sort((a, b) => b.form.submittedAt.localeCompare(a.form.submittedAt)),
    [all, templates],
  );
}
