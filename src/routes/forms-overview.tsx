import { createFileRoute } from "@tanstack/react-router";
import { EmptyState } from "@/components/ds/EmptyState";
import { PageTitle } from "@/components/shell/PageTitle";

export const Route = createFileRoute("/forms-overview")({
  head: () => ({
    meta: [
      { title: "Forms Overview | Forms Management" },
      { name: "description", content: "See overdue forms, affected jobs and on-time rates." },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <PageTitle title="Forms Overview" />
      <EmptyState
        art="charts"
        title="This page comes next"
        description="See overdue forms, affected jobs and on-time rates."
      />
    </>
  );
}
