import { createFileRoute } from "@tanstack/react-router";
import { FormNotFound } from "@/components/forms/FormNotFound";
import { TemplatePaper } from "@/components/forms/TemplatePaper";
import { useForm } from "@/lib/forms/store";
import { currentVersion } from "@/lib/forms/versions";

export const Route = createFileRoute("/form-templates/$formId/pdf")({
  validateSearch: (search: Record<string, unknown>): { version?: number } =>
    typeof search["version"] === "number" ? { version: search["version"] } : {},
  head: () => ({
    meta: [
      { title: "Export form | Forms Management" },
      { name: "description", content: "The form template as a printable A4 page." },
    ],
  }),
  component: Page,
});

function Page() {
  const form = useForm(Route.useParams().formId);
  const { version } = Route.useSearch();
  if (!form) return <FormNotFound />;
  return (
    <TemplatePaper
      form={form}
      version={form.versions.find((v) => v.number === version) ?? currentVersion(form)}
    />
  );
}
