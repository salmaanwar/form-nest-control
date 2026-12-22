import { createFileRoute, useBlocker, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { FormAnswers, RequiredNote } from "@/components/jobs/FormAnswers";
import { FormBadge, JobCard } from "@/components/jobs/JobCard";
import { JobNotFound } from "@/components/jobs/JobNotFound";
import { Alert } from "@/components/ds/Alert";
import { PageTitle } from "@/components/shell/PageTitle";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatDateTime } from "@/lib/date-format";
import { validateAnswers, visibleAnswers, type Answers } from "@/lib/forms/answers";
import { currentVersion } from "@/lib/forms/versions";
import { deleteSubmission, saveAnswers, useLinkedForm, type LinkedForm } from "@/lib/jobs/store";
import { fillState, formDates } from "@/lib/jobs/status";
import { EditAction, ExportIcon, MenuDots, Trash2, YesNoIcon } from "@/lib/icons";
import { toast } from "@/lib/toast";

export const Route = createFileRoute("/submitted-forms/$pm/$formId/")({
  validateSearch: (search: Record<string, unknown>): { edit?: true } =>
    search["edit"] === true ? { edit: true } : {},
  head: () => ({
    meta: [
      { title: "Submitted form | Forms Management" },
      { name: "description", content: "A submitted form with its PM job." },
    ],
  }),
  component: Page,
});

function Page() {
  const { pm, formId } = Route.useParams();
  const { edit } = Route.useSearch();
  const linked = useLinkedForm(pm, formId);
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);
  if (!linked?.form.submittedAt) return <JobNotFound back="/submitted-forms" />;

  const { job, form, template, version } = linked;
  const state = fillState(job, form, template.settings);
  const { due } = formDates(job, template.settings);
  const current = currentVersion(template);
  const params = { pm, formId };

  return (
    <>
      <PageTitle
        title={`PM Job Details ${pm}`}
        crumbs={[{ label: "Submitted Forms", to: "/submitted-forms" }, { label: pm }]}
      />
      <JobCard job={job} withModel />
      <section className="rounded-xl bg-card p-4">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-medium">{template.name}</h2>
            <p className="text-xs text-subtitle">
              Submitted {formatDateTime(form.submittedAt)} · form v{form.version}
              {state === "late" && ` · after it was due on ${formatDateTime(due)}`}
            </p>
          </div>
          <FormBadge state={state} />
          {!edit && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Actions">
                  <MenuDots className="rotate-90" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuItem
                  onSelect={() =>
                    void navigate({
                      to: "/submitted-forms/$pm/$formId",
                      params,
                      search: { edit: true },
                    })
                  }
                >
                  <EditAction /> Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => void navigate({ to: "/submitted-forms/$pm/$formId/pdf", params })}
                >
                  <ExportIcon /> Export
                </DropdownMenuItem>
                <DropdownMenuItem className="text-danger-text" onSelect={() => setDeleting(true)}>
                  <Trash2 /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
        {version.number < current.number && (
          <Alert title={`Filled with v${version.number}.`}>
            The form is now on v{current.number}; this submitted form keeps v{version.number}.
          </Alert>
        )}
        {edit ? (
          <Edit linked={linked} />
        ) : (
          <FormAnswers items={version.items} answers={form.answers} />
        )}
      </section>
      {deleting && (
        <ConfirmDialog
          open
          onOpenChange={setDeleting}
          tone="danger"
          title="Delete this submitted form?"
          description="Submission will be permanently deleted. This action can’t be undone."
          confirmLabel="Delete submitted form"
          onConfirm={() => {
            toast.success("Submitted form deleted.");
            void navigate({ to: "/submitted-forms" }).then(() => deleteSubmission(pm, formId));
          }}
        />
      )}
    </>
  );
}

function Edit({ linked: { job, form, version } }: { linked: LinkedForm }) {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<Answers>(form.answers);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const saved = useRef(false);
  const dirty = JSON.stringify(answers) !== JSON.stringify(form.answers);
  const blocker = useBlocker({
    shouldBlockFn: () => dirty && !saved.current,
    enableBeforeUnload: () => dirty && !saved.current,
    withResolver: true,
  });

  function save() {
    const found = validateAnswers(version.items, answers);
    setErrors(found);
    if (Object.keys(found).length) {
      requestAnimationFrame(() =>
        document.querySelector("[data-error]")?.scrollIntoView({ block: "center" }),
      );
      return;
    }
    saved.current = true;
    saveAnswers(job.pm, form.formId, visibleAnswers(version.items, answers));
    toast.success("Changes saved.");
    void navigate({ to: "/submitted-forms" });
  }

  return (
    <>
      <FormAnswers items={version.items} answers={answers} onChange={setAnswers} errors={errors} />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <RequiredNote />
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() =>
              void navigate({
                to: "/submitted-forms/$pm/$formId",
                params: { pm: job.pm, formId: form.formId },
              })
            }
          >
            Cancel
          </Button>
          <Button onClick={save}>
            <YesNoIcon /> Save changes
          </Button>
        </div>
      </div>
      {blocker.status === "blocked" && (
        <ConfirmDialog
          open
          onOpenChange={() => blocker.reset()}
          tone="danger"
          title="Discard your changes?"
          description="Everything you changed will be lost."
          cancelLabel="Keep editing"
          confirmLabel="Discard"
          onConfirm={() => blocker.proceed()}
        />
      )}
    </>
  );
}
