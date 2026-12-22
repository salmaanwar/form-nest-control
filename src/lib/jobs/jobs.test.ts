import { describe, expect, it } from "vitest";
import { validateAnswers, visibleAnswers } from "@/lib/forms/answers";
import { getForms } from "@/lib/forms/store";
import { sampleJobs } from "./sample-jobs";
import { fillState, formDates } from "./status";
import { deleteSubmission, linkedForms, submitForm } from "./store";

const form = (id: string) => getForms().find((f) => f.id === id)!;
const settings = form("dvor-monthly").settings;
const job = { start: "2026-10-08T09:00", end: "2026-10-08T12:00" };

describe("job forms", () => {
  it("works out when a form opens and is due from its settings", () => {
    expect(formDates(job, settings)).toEqual({ opens: job.start, due: job.end });
    expect(formDates(job, { ...settings, completion: "after", afterDays: 3 }).due).toBe(
      "2026-10-11T12:00",
    );
    expect(
      formDates(job, {
        ...settings,
        opens: "duration",
        openDays: 5,
        overdue: true,
        overdueDays: 2,
      }),
    ).toEqual({ opens: "2026-10-03T09:00", due: "2026-10-05T09:00" });
    expect(formDates(job, { ...settings, completion: "optional", opens: "before" })).toEqual({
      opens: "",
      due: "",
    });
  });

  it("shows every fill state in the sample jobs", () => {
    const states = sampleJobs().flatMap((j) =>
      linkedForms(j).map((l) => fillState(j, l.form, l.template.settings)),
    );
    for (const s of ["submitted", "late", "none", "early", "overdue", "completed-overdue"])
      expect(states).toContain(s);
  });

  it("keeps the counts of the sample forms equal to the sample jobs", () => {
    for (const f of getForms())
      expect(f.assignedJobs).toBe(
        sampleJobs().filter((j) => j.forms.some((x) => x.formId === f.id)).length,
      );
    const sent = sampleJobs().flatMap((j) => j.forms.filter((f) => f.submittedAt));
    for (const f of getForms())
      expect(f.versions.reduce((n, v) => n + v.submissions, 0)).toBe(
        sent.filter((s) => s.formId === f.id).length,
      );
  });

  it("asks for required answers, the open follow-up and the allowed range", () => {
    const items = form("dme-monthly").versions[0]!.items;
    expect(Object.keys(validateAnswers(items, {}))).toEqual([
      "dme-operating",
      "dme-power",
      "dme-alarm",
      "dme-calibration",
    ]);
    const answers = { "dme-operating": "No", "dme-power": "1001" };
    expect(validateAnswers(items, answers)).toMatchObject({
      "dme-fault": "This field is required.",
      "dme-power": "Enter 1000 or less.",
    });
    expect(visibleAnswers(items, { "dme-operating": "Yes", "dme-fault": "old" })).toEqual({
      "dme-operating": "Yes",
    });
  });

  it("counts a submitted form once, and takes it back when it is deleted", () => {
    const count = () => form("dvor-monthly").versions[0]!.submissions;
    const before = count();
    submitForm("2026002718", "dvor-monthly", {});
    submitForm("2026002718", "dvor-monthly", {});
    expect(count()).toBe(before + 1);
    deleteSubmission("2026002718", "dvor-monthly");
    expect(count()).toBe(before);
  });
});
