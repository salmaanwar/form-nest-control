import { createFileRoute, useBlocker, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { FormAnswers, RequiredNote } from "@/components/jobs/FormAnswers";
import { FormBadge } from "@/components/jobs/JobCard";
import { JobNotFound } from "@/components/jobs/JobNotFound";
import { Alert } from "@/components/ds/Alert";
import { PageTitle } from "@/components/shell/PageTitle";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { formatDateTime } from "@/lib/date-format";
import { isAnswered, validateAnswers, visibleAnswers, type Answers } from "@/lib/forms/answers";
import { submitForm, useLinkedForm, type LinkedForm } from "@/lib/jobs/store";
import { fillState, formDates } from "@/lib/jobs/status";

export const Route = createFileRoute("/all-jobs/$pm/fill/$formId")({
  head: () => ({
    meta: [
      { title: "Fill form | Forms Management" },
      { name: "description", content: "Fill and submit a form of a PM job." },
    ],
  }),
  component: Page,
});

function Page() {
  const { pm, formId } = Route.useParams();
  const linked = useLinkedForm(pm, formId);
  return linked ? <Fill linked={linked} /> : <JobNotFound back="/all-jobs" />;
}

function Fill({ linked }: { linked: LinkedForm }) {
  const { job, form, template, version } = linked;
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<Answers>({});
  const [errors, setErrors] = useState<Record<string, string> | null>(null);
  const sent = useRef(false);
  const dirty = Object.values(answers).some(isAnswered);
  const blocker = useBlocker({
    shouldBlockFn: () => dirty && !sent.current,
    enableBeforeUnload: () => dirty && !sent.current,
    withResolver: true,
  });
  const state = fillState(job, form, template.settings);
  const { due } = formDates(job, template.settings);

  function change(next: Answers) {
    setAnswers(next);
    if (errors) setErrors(validateAnswers(version.items, next));
  }

  function submit() {
    const found = validateAnswers(version.items, answers);
    setErrors(found);
    if (Object.keys(found).length) {
      requestAnimationFrame(() =>
        document.querySelector("[data-error]")?.scrollIntoView({ block: "center" }),
      );
      return;
    }
    sent.current = true;
    submitForm(job.pm, form.formId, visibleAnswers(version.items, answers));
    void navigate({
      to: "/all-jobs/$pm",
      params: { pm: job.pm },
      search: { submitted: form.formId },
      replace: true,
    });
  }

  return (
    <>
      <PageTitle
        title={template.name}
        crumbs={[
          { label: "PM Schedules", to: "/all-jobs" },
          { label: job.pm, to: `/all-jobs/${job.pm}` },
        ]}
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => void navigate({ to: "/all-jobs/$pm", params: { pm: job.pm } })}
            >
              Discard
            </Button>
            <Button onClick={submit}>Submit form</Button>
          </>
        }
      />
      <section className="rounded-xl bg-card p-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-subtitle">
            Form v{version.number} · linked to {job.systemType} – {job.type}
          </p>
          <FormBadge state={state} />
        </div>
        {state === "early" && (
          <Alert>
            The schedule starts on {formatDateTime(job.start)}. This form can be filled and
            submitted regardless.
          </Alert>
        )}
        {state === "overdue" && (
          <Alert tone="warning">
            This form was due on {formatDateTime(due)}. You can still submit it, and it will be
            flagged Overdue.
          </Alert>
        )}
        {state === "completed-overdue" && (
          <Alert tone="danger">
            This job was completed without a submitted form, so the form is flagged Overdue. It can
            still be filled.
          </Alert>
        )}
        <FormAnswers
          items={version.items}
          answers={answers}
          onChange={change}
          errors={errors ?? {}}
        />
        <div className="mt-4">
          <RequiredNote />
        </div>
      </section>
      {blocker.status === "blocked" && (
        <ConfirmDialog
          open
          onOpenChange={() => blocker.reset()}
          tone="danger"
          title="Discard your answers?"
          description="Everything you entered on this form will be cleared, and the form goes back to Not started. You can’t undo this."
          cancelLabel="Keep editing"
          confirmLabel="Discard"
          onConfirm={() => blocker.proceed()}
        />
      )}
    </>
  );
}
