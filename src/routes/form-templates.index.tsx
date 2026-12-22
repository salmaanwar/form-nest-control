import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { DeleteFormDialog } from "@/components/forms/DeleteFormDialog";
import { EmptyState } from "@/components/ds/EmptyState";
import { PageToolbar, type FilterGroup } from "@/components/ds/PageToolbar";
import { PageTitle } from "@/components/shell/PageTitle";
import { TablePagination, usePagination } from "@/components/TablePagination";
import { StatusPill, TableRowActions } from "@/components/TableRowActions";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateWithYear } from "@/lib/date-format";
import { MAINTENANCE_TYPES, SYSTEM_MODELS, SYSTEM_TYPES } from "@/lib/forms/sample-data";
import { deleteForm, useForms } from "@/lib/forms/store";
import type { FormTemplate } from "@/lib/forms/types";
import { currentVersion, isActive, rangeText, totalSubmissions } from "@/lib/forms/versions";
import { CopyIcon, Plus } from "@/lib/icons";
import { toast } from "@/lib/toast";

export const Route = createFileRoute("/form-templates/")({
  head: () => ({
    meta: [
      { title: "Form Templates | Forms Management" },
      { name: "description", content: "Create forms and link them to PM jobs." },
    ],
  }),
  component: Page,
});

const choices = (list: string[]) => [
  { value: "all", label: "All" },
  ...list.map((v) => ({ value: v, label: v })),
];

function Page() {
  const forms = useForms();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [systems, setSystems] = useState<string[]>([]);
  const [maintenance, setMaintenance] = useState<string[]>([]);
  const [models, setModels] = useState<string[]>([]);
  const [status, setStatus] = useState("all");
  const [dates, setDates] = useState({ from: "", to: "" });
  const [deleting, setDeleting] = useState<FormTemplate | null>(null);

  const shown = useMemo(() => {
    const has = (list: string[], v: string) => !list.length || list.includes(v);
    return forms.filter((f) => {
      const v = currentVersion(f);
      return (
        f.name.toLowerCase().includes(query.trim().toLowerCase()) &&
        has(systems, f.systemType) &&
        has(maintenance, f.maintenanceType) &&
        has(models, f.systemModel) &&
        (status === "all" || (status === "Active") === isActive(v)) &&
        // Any form whose effective dates touch the chosen range.
        (!dates.from || !v.end || v.end >= dates.from) &&
        (!dates.to || v.start <= dates.to)
      );
    });
  }, [forms, query, systems, maintenance, models, status, dates]);
  const paging = usePagination(shown);

  const filterGroups: FilterGroup[] = [
    {
      key: "system",
      label: "System Type",
      mode: "multi",
      value: systems,
      onChange: setSystems,
      options: choices(SYSTEM_TYPES),
    },
    {
      key: "maintenance",
      label: "Maintenance Type",
      mode: "multi",
      value: maintenance,
      onChange: setMaintenance,
      options: choices(MAINTENANCE_TYPES),
    },
    {
      key: "model",
      label: "System Model",
      mode: "multi",
      value: models,
      onChange: setModels,
      options: choices(Object.values(SYSTEM_MODELS).flat()),
    },
    {
      key: "status",
      label: "Status",
      value: status,
      onChange: setStatus,
      options: choices(["Active", "Inactive"]),
    },
    { key: "date", label: "Date", mode: "daterange", value: dates, onChange: setDates },
  ];

  const open = (f: FormTemplate) =>
    void navigate({ to: "/form-templates/$formId", params: { formId: f.id } });
  const newForm = () => void navigate({ to: "/form-templates/new" });

  return (
    <>
      <PageTitle
        title="Form Templates"
        actions={
          <Button onClick={newForm}>
            <Plus /> New form
          </Button>
        }
      />
      {forms.length === 0 ? (
        <EmptyState
          art="note"
          title="No forms yet"
          description="Create the first form and link it to a system type."
          ctaLabel="New form"
          onCta={newForm}
        />
      ) : (
        <>
          <PageToolbar
            query={query}
            onQueryChange={setQuery}
            placeholder="Search by form name"
            filterGroups={filterGroups}
          />
          {shown.length === 0 ? (
            <EmptyState
              title="No results found."
              description="We didn’t find anything that matches. Please try different keywords."
            />
          ) : (
            <>
              <Table className="min-w-[1080px] [&_td:first-child]:pl-4 [&_th:first-child]:pl-4 [&_th:last-child]:pr-2">
                <TableHeader>
                  <TableRow>
                    {[
                      "Form",
                      "System Type",
                      "Maintenance Type",
                      "System Model",
                      "Effective dates",
                      "Status",
                      "Version",
                      "Assigned jobs",
                      "Submissions",
                    ].map((h) => (
                      <TableHead key={h}>{h}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paging.pageItems.map((f) => {
                    const v = currentVersion(f);
                    return (
                      <TableRow
                        key={f.id}
                        className="cursor-pointer whitespace-nowrap"
                        onClick={() => open(f)}
                      >
                        <TableCell className="max-w-56 truncate font-medium" title={f.name}>
                          <Link to="/form-templates/$formId" params={{ formId: f.id }}>
                            {f.name}
                          </Link>
                        </TableCell>
                        <TableCell>{f.systemType}</TableCell>
                        <TableCell>{f.maintenanceType || "—"}</TableCell>
                        <TableCell>{f.systemModel || "—"}</TableCell>
                        <TableCell>
                          {v.end ? (
                            rangeText(v.start, v.end)
                          ) : (
                            <>
                              {formatDateWithYear(v.start)}{" "}
                              <span className="text-muted-foreground">– No end date</span>
                            </>
                          )}
                        </TableCell>
                        <TableCell>
                          <StatusPill isActive={isActive(v)} />
                        </TableCell>
                        <TableCell>v{v.number}</TableCell>
                        <TableCell>{f.assignedJobs}</TableCell>
                        <TableCell className="relative">
                          {totalSubmissions(f)}
                          <div
                            className="absolute inset-y-0 right-4 flex items-center"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <TableRowActions
                              editLabel={`Edit ${f.name}`}
                              deleteLabel={`Delete ${f.name}`}
                              onEdit={() =>
                                void navigate({
                                  to: "/form-templates/$formId/edit",
                                  params: { formId: f.id },
                                })
                              }
                              extraActions={
                                <Button
                                  size="icon"
                                  variant="secondary"
                                  data-ds-size="auto"
                                  aria-label={`Clone ${f.name}`}
                                  title="Clone"
                                  className="h-9 w-9 shrink-0 rounded-full border border-border/60 !bg-[var(--btn-secondary-bg)] text-foreground hover:!bg-[var(--btn-secondary-bg-hover)]"
                                  onClick={() =>
                                    void navigate({
                                      to: "/form-templates/new",
                                      search: { clone: f.id },
                                    })
                                  }
                                >
                                  <CopyIcon size={16} />
                                </Button>
                              }
                              onDelete={() => setDeleting(f)}
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              <TablePagination {...paging} itemLabel="forms" className="mt-4" />
            </>
          )}
        </>
      )}
      {deleting && (
        <DeleteFormDialog
          form={deleting}
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            deleteForm(deleting.id);
            setDeleting(null);
            toast.success("Form deleted.");
          }}
        />
      )}
    </>
  );
}
