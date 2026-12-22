import { createFileRoute } from "@tanstack/react-router";
import { EmptyState } from "@/components/ds/EmptyState";
import { PageTitle } from "@/components/shell/PageTitle";

export const Route = createFileRoute("/form-templates")({
  head: () => ({
    meta: [
      { title: "Form Templates | Forms Management" },
      { name: "description", content: "Create forms and link them to PM jobs." },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <PageTitle title="Form Templates" />
      <EmptyState
        art="note"
        title="This page comes next"
        description="Create forms and link them to PM jobs."
      />
    </>
  );
}
