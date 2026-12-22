import { formatDateWithYear } from "@/lib/date-format";
import type { FormTemplate } from "@/lib/forms/types";
import { submissionsText, versionLabel } from "@/lib/forms/versions";
import { HistoryIcon } from "@/lib/icons";

export function VersionHistory({ form }: { form: FormTemplate }) {
  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="flex items-center gap-2 text-sm font-medium">
        <HistoryIcon size={18} className="text-subtitle" /> Version history
      </h2>
      <ul className="mt-2 space-y-3">
        {[...form.versions].reverse().map((v) => (
          <li key={v.number}>
            <p className="flex justify-between gap-2 text-sm font-medium">
              {versionLabel(form, v)}
              <span className="text-xs font-normal text-subtitle">
                {formatDateWithYear(v.start)}
              </span>
            </p>
            <p className="mt-0.5 text-xs text-primary">{submissionsText(v.submissions)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
