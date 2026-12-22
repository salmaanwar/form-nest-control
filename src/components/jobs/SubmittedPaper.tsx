import type { ReactNode } from "react";
import { PaperPage, PaperSection } from "@/components/forms/Paper";
import { formatDateTime, formatDateWithYear } from "@/lib/date-format";
import { answerText, openFollowUp } from "@/lib/forms/answers";
import type { FormField } from "@/lib/forms/types";
import type { LinkedForm } from "@/lib/jobs/store";
import { fillState, formDates } from "@/lib/jobs/status";

export function SubmittedPaper({ linked }: { linked: LinkedForm }) {
  const { job, form, template, version } = linked;
  const late = fillState(job, form, template.settings) === "late";
  const { due } = formDates(job, template.settings);
  const details: [string, string][] = [
    ["PM No", job.pm],
    ["Classification", "NONAIRAC"],
    ["Location", job.location],
    ["Category/System", `${job.category} | ${job.systemType}`],
    ["Asset ID", job.assetId],
    ["Description", job.description],
    ["Type", job.type],
    ["Created by", "Admin · 27 Dec, 2025 | 21:54"],
    ["Schedule start", formatDateTime(job.start)],
    ["Schedule end", formatDateTime(job.end)],
  ];
  let number = 0;
  const row = (f: FormField, followUp = false): ReactNode => {
    const { text, note } = answerText(f, form.answers[f.id]);
    const follow = openFollowUp(f, form.answers);
    if (!followUp) number += 1;
    return [
      <tr key={f.id} className="paper-line break-inside-avoid border-t align-top">
        <td className="paper-line border-r p-4">
          <div className="flex gap-2">
            <span className="paper-accent font-semibold">
              {followUp ? "↳" : String(number).padStart(2, "0")}
            </span>
            {f.label}
          </div>
        </td>
        <td className="p-4">
          {text && <p className="whitespace-pre-line font-medium">{text}</p>}
          {note && <p className="paper-muted text-xs">{note}</p>}
        </td>
      </tr>,
      follow && row(follow, true),
    ];
  };
  return (
    <PaperPage
      crumbs={[
        { label: "Submitted Forms", to: "/submitted-forms" },
        { label: job.pm, to: `/submitted-forms/${job.pm}/${form.formId}` },
        { label: "Export" },
      ]}
      kind="Submitted form"
      reference={`Report no. ${job.pm}`}
    >
      <div>
        <h2 className="text-[22px] font-semibold">{template.name}</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Form version {version.number}</li>
          <li>Submitted {formatDateTime(form.submittedAt)}</li>
          <li>
            <b className="font-semibold">Status:</b>{" "}
            {late ? `Submitted late. The form was due ${formatDateTime(due)}.` : "Submitted"}
          </li>
        </ul>
      </div>
      <PaperSection title="Job details">
        <dl className="grid gap-x-0 sm:grid-cols-2 print:grid-cols-2">
          {details.map(([label, value]) => (
            <div key={label} className="paper-line grid grid-cols-[130px_1fr] border-b py-2.5">
              <dt>{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </PaperSection>
      <PaperSection title="Answers">
        <table className="paper-line w-full table-fixed border text-left">
          <thead className="paper-box">
            <tr>
              <th className="paper-line border-r px-4 py-2.5 font-semibold">Question</th>
              <th className="px-4 py-2.5 font-semibold">Answer</th>
            </tr>
          </thead>
          <tbody>
            {version.items.map((item) =>
              item.kind === "field"
                ? row(item.field)
                : [
                    <tr key={item.section.id} className="paper-line border-t">
                      <th colSpan={2} className="paper-band px-4 py-2 font-semibold">
                        {item.section.name}
                      </th>
                    </tr>,
                    ...item.section.fields.map((f) => row(f)),
                  ],
            )}
          </tbody>
        </table>
      </PaperSection>
      <PaperSection title="Sign-off">
        <div className="grid break-inside-avoid grid-cols-3 gap-6">
          {[
            ["Technician", "Technician A"],
            ["Signature", ""],
            ["Date", formatDateWithYear(form.submittedAt)],
          ].map(([label, value]) => (
            <div key={label}>
              <p>{label}</p>
              <p className="paper-line-dark mt-2 min-h-7 border-b font-medium">{value}</p>
            </div>
          ))}
        </div>
      </PaperSection>
    </PaperPage>
  );
}
