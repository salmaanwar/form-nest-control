import { createFileRoute } from "@tanstack/react-router";
import { JobNotFound } from "@/components/jobs/JobNotFound";
import { SubmittedPaper } from "@/components/jobs/SubmittedPaper";
import { useLinkedForm } from "@/lib/jobs/store";

export const Route = createFileRoute("/submitted-forms/$pm/$formId/pdf")({
  head: () => ({
    meta: [
      { title: "Export submitted form | Forms Management" },
      { name: "description", content: "The submitted form as a printable A4 page." },
    ],
  }),
  component: Page,
});

function Page() {
  const { pm, formId } = Route.useParams();
  const linked = useLinkedForm(pm, formId);
  return linked?.form.submittedAt ? (
    <SubmittedPaper linked={linked} />
  ) : (
    <JobNotFound back="/submitted-forms" />
  );
}
