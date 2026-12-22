import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { FormBuilder } from "@/components/forms/FormBuilder";
import { FormNotFound } from "@/components/forms/FormNotFound";
import { getForms } from "@/lib/forms/store";

export const Route = createFileRoute("/form-templates/$formId/new-version")({
  head: () => ({
    meta: [
      { title: "New version | Forms Management" },
      { name: "description", content: "Build the next version of a form template." },
    ],
  }),
  component: Page,
});

function Page() {
  const { formId } = Route.useParams();
  const [form] = useState(() => getForms().find((f) => f.id === formId));
  return form ? <FormBuilder mode={{ kind: "version", form }} /> : <FormNotFound />;
}
