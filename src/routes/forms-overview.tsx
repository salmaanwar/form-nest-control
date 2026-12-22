import { createFileRoute } from "@tanstack/react-router";
import { LateByCard, OnTimeCard, RateByMonthCard } from "@/components/overview/PeriodCards";
import { RightNow } from "@/components/overview/RightNow";
import { PageTitle } from "@/components/shell/PageTitle";
import { FORMS, type OverviewForm } from "@/lib/overview/data";

type Empty = "zero" | "new";
const NO_FORMS: OverviewForm[] = [];

export const Route = createFileRoute("/forms-overview")({
  /**
   * Shows the empty states of the demo. `?empty=zero`: nothing is overdue or due, each tab with its own text.
   * `?empty=new`: no form is assigned to any PM job yet.
   */
  validateSearch: (search: Record<string, unknown>): { empty?: Empty } =>
    search["empty"] === "zero" || search["empty"] === "new" ? { empty: search["empty"] } : {},
  head: () => ({
    meta: [
      { title: "Forms Overview | Forms Management" },
      { name: "description", content: "See overdue forms, affected jobs and on-time rates." },
    ],
  }),
  component: Page,
});

function Page() {
  const { empty } = Route.useSearch();
  const forms = empty ? NO_FORMS : FORMS;
  return (
    <>
      <PageTitle title="Forms Overview" />
      <h2 className="mb-4 text-lg font-medium">Right now</h2>
      <RightNow forms={forms} noForms={empty === "new"} />
      <h2 className="mb-4 mt-8 text-lg font-medium">Over a period</h2>
      <div className="grid gap-4 xl:grid-cols-2">
        <OnTimeCard forms={forms} />
        <RateByMonthCard forms={forms} />
        <LateByCard forms={forms} by="category" title="Late forms by system category" />
        <LateByCard forms={forms} by="sector" title="Late forms by sector" />
      </div>
    </>
  );
}
