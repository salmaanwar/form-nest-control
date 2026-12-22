import { useNavigate } from "@tanstack/react-router";
import { EmptyState } from "@/components/ds/EmptyState";
import { PageTitle } from "@/components/shell/PageTitle";
import { Button } from "@/components/ui/button";

export function JobNotFound({ back }: { back: "/all-jobs" | "/submitted-forms" }) {
  const navigate = useNavigate();
  const jobs = back === "/all-jobs";
  return (
    <>
      <PageTitle title={jobs ? "PM Job Details" : "Submitted form"} />
      <EmptyState
        title="This page isn’t here"
        description="It was deleted, or the page was reloaded. The demo goes back to its sample data after a reload."
        actions={
          <Button onClick={() => void navigate({ to: back })}>
            Back to {jobs ? "All Jobs" : "Submitted Forms"}
          </Button>
        }
      />
    </>
  );
}
