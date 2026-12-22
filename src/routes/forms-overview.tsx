import { createFileRoute } from "@tanstack/react-router";
import { LateByCard, OnTimeCard, RateByMonthCard } from "@/components/overview/PeriodCards";
import { RightNow } from "@/components/overview/RightNow";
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
      <h2 className="text-lg font-medium">Right now</h2>
      <p className="mb-4 text-xs text-muted-foreground">Not affected by the filters below</p>
      <RightNow />
      <h2 className="mb-4 mt-8 text-lg font-medium">Over a period</h2>
      <div className="grid gap-4 xl:grid-cols-2">
        <OnTimeCard />
        <RateByMonthCard />
        <LateByCard by="category" title="Late forms by system category" />
        <LateByCard by="sector" title="Late forms by sector" />
      </div>
    </>
  );
}
