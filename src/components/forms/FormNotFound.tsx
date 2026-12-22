import { useNavigate } from "@tanstack/react-router";
import { EmptyState } from "@/components/ds/EmptyState";
import { PageTitle } from "@/components/shell/PageTitle";
import { Button } from "@/components/ui/button";

export function FormNotFound() {
  const navigate = useNavigate();
  return (
    <>
      <PageTitle title="View form" />
      <EmptyState
        title="This form isn’t here"
        description="It was deleted, or the page was reloaded. The demo goes back to its sample forms after a reload."
        actions={
          <Button onClick={() => void navigate({ to: "/form-templates" })}>
            Back to Form Templates
          </Button>
        }
      />
    </>
  );
}
