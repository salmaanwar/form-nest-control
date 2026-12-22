import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { FormBadge } from "@/components/jobs/JobCard";
import { EmptyState } from "@/components/ds/EmptyState";
import { PageToolbar } from "@/components/ds/PageToolbar";
import { PageTitle } from "@/components/shell/PageTitle";
import { TablePagination, usePagination } from "@/components/TablePagination";
import { TableRowActions } from "@/components/TableRowActions";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateTime } from "@/lib/date-format";
import { useSubmissions, type LinkedForm } from "@/lib/jobs/store";
import { fillState } from "@/lib/jobs/status";

export const Route = createFileRoute("/submitted-forms/")({
  head: () => ({
    meta: [
      { title: "Submitted Forms | Forms Management" },
      { name: "description", content: "Every form submitted from PM jobs." },
    ],
  }),
  component: Page,
});

const all = { value: "all", label: "All" };
const choices = (list: string[]) => [
  all,
  ...[...new Set(list)].map((v) => ({ value: v, label: v })),
];
const stateOf = (l: LinkedForm) => fillState(l.job, l.form, l.template.settings);

function Page() {
  const submissions = useSubmissions();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [forms, setForms] = useState<string[]>([]);
  const [systems, setSystems] = useState<string[]>([]);
  const [status, setStatus] = useState("all");
  const [dates, setDates] = useState({ from: "", to: "" });

  const shown = useMemo(
    () =>
      submissions.filter((l) => {
        const day = l.form.submittedAt.slice(0, 10);
        return (
          l.job.pm.includes(query.trim()) &&
          (!forms.length || forms.includes(l.template.name)) &&
          (!systems.length || systems.includes(l.job.systemType)) &&
          (status === "all" || status === stateOf(l)) &&
          (!dates.from || day >= dates.from) &&
          (!dates.to || day <= dates.to)
        );
      }),
    [submissions, query, forms, systems, status, dates],
  );
  const paging = usePagination(shown);
  const go = (l: LinkedForm, edit: boolean) =>
    void navigate({
      to: "/submitted-forms/$pm/$formId",
      params: { pm: l.job.pm, formId: l.form.formId },
      search: edit ? { edit: true } : {},
    });

  return (
    <>
      <PageTitle title="Submitted Forms" />
      <PageToolbar
        query={query}
        onQueryChange={setQuery}
        placeholder="Search by PM No"
        filterGroups={[
          {
            key: "form",
            label: "Form",
            mode: "multi",
            value: forms,
            onChange: setForms,
            options: choices(submissions.map((l) => l.template.name)),
          },
          {
            key: "system",
            label: "System type",
            mode: "multi",
            value: systems,
            onChange: setSystems,
            options: choices(submissions.map((l) => l.job.systemType)),
          },
          {
            key: "status",
            label: "Status",
            value: status,
            onChange: setStatus,
            options: [
              all,
              { value: "submitted", label: "Submitted" },
              { value: "late", label: "Submitted · Overdue" },
            ],
          },
          { key: "date", label: "Date", mode: "daterange", value: dates, onChange: setDates },
        ]}
      />
      {submissions.length === 0 ? (
        <EmptyState
          title="No submitted forms yet."
          description="Forms appear here when a technician submits them."
        />
      ) : shown.length === 0 ? (
        <EmptyState
          title="No results found."
          description="We didn’t find anything that matches. Please try different keywords."
        />
      ) : (
        <>
          <Table className="min-w-[1080px]">
            <TableHeader>
              <TableRow>
                {[
                  "PM No",
                  "Form",
                  "Version",
                  "System type",
                  "Maintenance type",
                  "System model",
                  "Submitted",
                  "Status",
                ].map((h) => (
                  <TableHead key={h}>{h}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {paging.pageItems.map((l) => (
                <TableRow
                  key={l.job.pm + l.form.formId}
                  className="cursor-pointer whitespace-nowrap"
                  onClick={() => go(l, false)}
                >
                  <TableCell>
                    <Link
                      to="/submitted-forms/$pm/$formId"
                      params={{ pm: l.job.pm, formId: l.form.formId }}
                      className="text-primary"
                    >
                      {l.job.pm}
                    </Link>
                  </TableCell>
                  <TableCell className="max-w-56 truncate" title={l.template.name}>
                    {l.template.name}
                  </TableCell>
                  <TableCell>v{l.form.version}</TableCell>
                  <TableCell>{l.job.systemType}</TableCell>
                  <TableCell>{l.job.type}</TableCell>
                  <TableCell>{l.job.systemModel || "—"}</TableCell>
                  <TableCell>{formatDateTime(l.form.submittedAt)}</TableCell>
                  <TableCell className="relative">
                    <FormBadge state={stateOf(l)} />
                    <div
                      className="absolute inset-y-0 right-4 flex items-center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <TableRowActions
                        editLabel={`Edit the submitted form of ${l.job.pm}`}
                        onEdit={() => go(l, true)}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination {...paging} itemLabel="submitted forms" className="mt-4" />
        </>
      )}
    </>
  );
}
