import { createFileRoute } from "@tanstack/react-router";
import { EmptyState } from "@/components/ds/EmptyState";
import { PageTitle } from "@/components/shell/PageTitle";

export const Route = createFileRoute("/submitted-forms")({
  head: () => ({
    meta: [
      { title: "Submitted Forms | Forms Management" },
      { name: "description", content: "See every form submitted from PM jobs." },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <PageTitle title="Submitted Forms" />
      <EmptyState
        art="search"
        title="This page comes next"
        description="See every form submitted from PM jobs."
      />
    </>
  );
}
