import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/date-format";
import type { Job } from "@/lib/jobs/types";
import type { FillState } from "@/lib/jobs/status";
import {
  EndIcon,
  Flag,
  LayersIcon,
  LocationIcon,
  NavForms,
  PersonIcon,
  StartIcon,
  TagIcon,
  ToolboxIcon,
} from "@/lib/icons";
import { cn } from "@/lib/utils";

/** The job on top of its pages. Submitted Forms also shows the system model. */
export function JobCard({
  job,
  withModel = false,
  withOverdue = false,
}: {
  job: Job;
  withModel?: boolean;
  /** Completed while a form is still missing after its due date. */
  withOverdue?: boolean;
}) {
  const rows: [ReactNode, string, string][] = [
    [<LocationIcon key="i" />, "Location", job.location],
    [<LayersIcon key="i" />, "Category/System", `${job.category} | ${job.systemType}`],
    ...(withModel
      ? [
          [<LayersIcon key="i" />, "System model", job.systemModel || "—"] as [
            ReactNode,
            string,
            string,
          ],
        ]
      : []),
    [<TagIcon key="i" />, "Asset ID", job.assetId],
    [<NavForms key="i" />, "Description", job.description],
    [<ToolboxIcon key="i" />, "Type", job.type],
    [<PersonIcon key="i" />, "Created By/Date", "Admin · 27 Dec, 2025 | 21:54"],
    [<StartIcon key="i" />, "Schedule Start", formatDateTime(job.start)],
    [<EndIcon key="i" />, "Schedule End", formatDateTime(job.end)],
  ];
  return (
    <section className="mb-4 rounded-2xl bg-card p-6">
      <div className="mb-6 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-subtitle">PM No:</span>
        <span className="font-medium text-primary">{job.pm}</span>
        <Badge variant={job.completed ? "success" : "active"}>
          {job.completed ? "Completed" : "Active"}
        </Badge>
        {withOverdue && (
          <Badge variant="pending">
            <Flag /> Completed with Overdue
          </Badge>
        )}
        <span className="ml-auto flex items-center gap-2">
          <span className="text-subtitle">Classification:</span>
          <Badge variant="success">NONAIRAC</Badge>
        </span>
      </div>
      <dl
        className={cn(
          "grid gap-x-4 gap-y-6 sm:grid-cols-2",
          withModel ? "lg:grid-cols-3" : "xl:grid-cols-4",
        )}
      >
        {rows.map(([icon, label, value]) => (
          <div key={label} className="flex min-w-0 items-center gap-2">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
              {icon}
            </span>
            <div className="min-w-0">
              <dt className="text-sm text-subtitle">{label}</dt>
              <dd className="truncate text-sm font-medium" title={value}>
                {value}
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}

const BADGES: Record<FillState, ["success" | "pending" | "neutral" | "danger" | "info", string]> = {
  submitted: ["success", "Submitted"],
  late: ["pending", "Submitted · Overdue"],
  none: ["neutral", "Not started"],
  early: ["info", "Pending"],
  overdue: ["pending", "Overdue"],
  "completed-overdue": ["danger", "Overdue"],
};

export function FormBadge({ state }: { state: FillState }) {
  const [variant, label] = BADGES[state];
  return <Badge variant={variant}>{label}</Badge>;
}
