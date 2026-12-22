import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { FormBadge, JobCard } from "@/components/jobs/JobCard";
import { JobNotFound } from "@/components/jobs/JobNotFound";
import { PageTitle } from "@/components/shell/PageTitle";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDateTime } from "@/lib/date-format";
import { useForms } from "@/lib/forms/store";
import { completeJob, linkedForms, useJob, type LinkedForm } from "@/lib/jobs/store";
import { fillState, formDates, scheduleText } from "@/lib/jobs/status";
import { HistoryIcon, YesNoIcon } from "@/lib/icons";

export const Route = createFileRoute("/all-jobs/$pm/")({
  validateSearch: (search: Record<string, unknown>): { submitted?: string } =>
    typeof search["submitted"] === "string" ? { submitted: search["submitted"] } : {},
  head: () => ({
    meta: [
      { title: "PM Job Details | Forms Management" },
      { name: "description", content: "A PM job, its forms and their status." },
    ],
  }),
  component: Page,
});

const MEM_TABS = ["Actions", "Workers", "Spare Parts", "Reschedule History"];

function Page() {
  const { pm } = Route.useParams();
  const { submitted } = Route.useSearch();
  const job = useJob(pm);
  const templates = useForms();
  const navigate = useNavigate();
  const [popup, setPopup] = useState<"complete" | "reschedule" | null>(null);
  if (!job) return <JobNotFound back="/all-jobs" />;

  const linked = linkedForms(job, templates);
  const state = (l: LinkedForm) => fillState(job, l.form, l.template.settings);
  const done = linked.filter((l) => l.form.submittedAt);
  const missing = linked.filter((l) => !l.form.submittedAt);
  const blocking = missing.filter((l) => l.template.settings.completion === "blocks");
  const justSent = linked.find((l) => l.form.formId === submitted && l.form.submittedAt);
  const view = (formId: string) =>
    void navigate({ to: "/submitted-forms/$pm/$formId", params: { pm, formId } });
  const closeSent = () => void navigate({ to: "/all-jobs/$pm", params: { pm }, replace: true });

  return (
    <>
      <PageTitle
        title={`PM Job Details ${pm}`}
        crumbs={[{ label: "PM Schedules", to: "/all-jobs" }, { label: pm }]}
        actions={
          !job.completed && (
            <>
              <Button variant="outline" onClick={() => setPopup("reschedule")}>
                <HistoryIcon /> Reschedule
              </Button>
              <Button variant="outline" onClick={() => setPopup("complete")}>
                <YesNoIcon /> Complete job
              </Button>
            </>
          )
        }
      />
      <JobCard
        job={job}
        withOverdue={job.completed && linked.some((l) => state(l) === "completed-overdue")}
      />
      <Tabs
        key={pm}
        defaultValue={linked.length ? "Form" : "Documents"}
        className="overflow-hidden rounded-xl bg-card"
      >
        <TabsList className="overflow-x-auto overflow-y-hidden">
          {[...MEM_TABS, "Documents"].map((t) => (
            <TabsTrigger key={t} value={t}>
              {t}
            </TabsTrigger>
          ))}
          {linked.length > 0 && (
            <TabsTrigger value="Form">
              Form · {done.length}/{linked.length}
            </TabsTrigger>
          )}
        </TabsList>
        {MEM_TABS.map((t) => (
          <TabsContent
            key={t}
            value={t}
            className="px-4 pb-10 pt-8 text-center text-sm text-subtitle"
          >
            {t} is part of MEM and isn’t built in this demo.
          </TabsContent>
        ))}
        <TabsContent value="Documents" className="p-4 pt-2">
          {done.length ? (
            <ul className="space-y-2">
              {done.map((l) => (
                <li
                  key={l.form.formId}
                  className="flex flex-wrap items-center gap-4 rounded-lg bg-background p-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{l.template.name}</p>
                    <p className="text-xs text-subtitle">
                      Submitted {formatDateTime(l.form.submittedAt)}
                    </p>
                  </div>
                  <Button variant="secondary" onClick={() => view(l.form.formId)}>
                    View form
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-8 text-center text-sm text-subtitle">
              {linked.length
                ? "Submitted forms appear here."
                : `No form is linked to ${job.systemType} – ${job.type} yet.`}
            </p>
          )}
        </TabsContent>
        {linked.length > 0 && (
          <TabsContent value="Form" className="p-4 pt-2">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-medium">Forms for this PM</h2>
                <p className="text-xs text-muted-foreground">
                  {job.assetId} · {job.systemType} – {job.type} · schedule {scheduleText(job)}
                </p>
              </div>
              <span className="text-xs text-subtitle">
                {done.length} of {linked.length} submitted
              </span>
            </div>
            <Table className="min-w-[820px] [--table-row-bg:var(--background)]">
              <TableHeader>
                <TableRow>
                  {["Form", "Opens", "Due by", "Status", ""].map((h) => (
                    <TableHead key={h}>{h || <span className="sr-only">Action</span>}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {linked.map((l) => {
                  const { opens, due } = formDates(job, l.template.settings);
                  const s = state(l);
                  return (
                    <TableRow key={l.form.formId}>
                      <TableCell>
                        <p className="font-medium">{l.template.name}</p>
                        <p className="text-xs text-muted-foreground">v{l.form.version}</p>
                      </TableCell>
                      <TableCell>{opens ? formatDateTime(opens) : "Any time"}</TableCell>
                      <TableCell>{formatDateTime(due)}</TableCell>
                      <TableCell>
                        <FormBadge state={s} />
                      </TableCell>
                      <TableCell className="text-right">
                        {l.form.submittedAt ? (
                          <Button variant="secondary" onClick={() => view(l.form.formId)}>
                            View form
                          </Button>
                        ) : (
                          <Button
                            onClick={() =>
                              void navigate({
                                to: "/all-jobs/$pm/fill/$formId",
                                params: { pm, formId: l.form.formId },
                              })
                            }
                          >
                            Fill form
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TabsContent>
        )}
      </Tabs>
      {justSent && (
        <ConfirmDialog
          open
          onOpenChange={closeSent}
          tone="success"
          title="Form submitted"
          description={`${justSent.template.name} is now in the Documents tab.`}
          cancelLabel="View form"
          onCancel={() => view(justSent.form.formId)}
          confirmLabel="Done"
          onConfirm={closeSent}
        />
      )}
      {popup === "reschedule" && (
        <ConfirmDialog
          open
          onOpenChange={() => setPopup(null)}
          title="Reschedule is part of MEM"
          description="It isn’t built in this demo."
          hideActions
        />
      )}
      {popup === "complete" &&
        (blocking.length ? (
          <ConfirmDialog
            open
            onOpenChange={() => setPopup(null)}
            tone="warning"
            title="Can’t complete this job"
            description={`Submit ${blocking.map((l) => `“${l.template.name}”`).join(" and ")} first. The job can’t be completed without it.`}
            hideActions
          />
        ) : (
          <ConfirmDialog
            open
            onOpenChange={() => setPopup(null)}
            title="Complete this job?"
            description={
              missing.length
                ? `${missing.length === 1 ? "1 form isn’t" : `${missing.length} forms aren’t`} submitted yet. You can still fill ${missing.length === 1 ? "it" : "them"} after the job is completed.`
                : "All its forms are submitted."
            }
            confirmLabel="Complete job"
            onConfirm={() => {
              completeJob(pm);
              setPopup(null);
            }}
          />
        ))}
    </>
  );
}
