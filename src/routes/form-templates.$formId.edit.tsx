import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { FormBuilder } from "@/components/forms/FormBuilder";
import { FormNotFound } from "@/components/forms/FormNotFound";
import { getForms } from "@/lib/forms/store";
import { currentVersion } from "@/lib/forms/versions";

export const Route = createFileRoute("/form-templates/$formId/edit")({
  validateSearch: (search: Record<string, unknown>): { version?: number } =>
    typeof search["version"] === "number" ? { version: search["version"] } : {},
  head: () => ({
    meta: [
      { title: "Edit form | Forms Management" },
      { name: "description", content: "Change a form template." },
    ],
  }),
  component: Page,
});

function Page() {
  const { formId } = Route.useParams();
  const { version } = Route.useSearch();
  // The form as it was when the page opened: saving must not reset the page before it closes.
  const [form] = useState(() => getForms().find((f) => f.id === formId));
  if (!form) return <FormNotFound />;
  const target = form.versions.find((v) => v.number === version) ?? currentVersion(form);
  return <FormBuilder mode={{ kind: "edit", form, version: target }} />;
}
