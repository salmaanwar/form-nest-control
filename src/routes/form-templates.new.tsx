import { createFileRoute } from "@tanstack/react-router";
import { FormBuilder } from "@/components/forms/FormBuilder";
import { getForms } from "@/lib/forms/store";

export const Route = createFileRoute("/form-templates/new")({
  validateSearch: (search: Record<string, unknown>): { clone?: string } =>
    typeof search["clone"] === "string" ? { clone: search["clone"] } : {},
  head: () => ({
    meta: [
      { title: "New form | Forms Management" },
      { name: "description", content: "Build a new form and link it to a system type." },
    ],
  }),
  component: Page,
});

function Page() {
  const { clone } = Route.useSearch();
  const source = getForms().find((f) => f.id === clone);
  return <FormBuilder key={clone ?? "new"} mode={{ kind: "new", ...(source ? { source } : {}) }} />;
}
