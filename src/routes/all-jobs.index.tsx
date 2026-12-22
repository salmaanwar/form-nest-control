import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/ds/EmptyState";
import { PageToolbar } from "@/components/ds/PageToolbar";
import { PageTitle } from "@/components/shell/PageTitle";
import { TablePagination, usePagination } from "@/components/TablePagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useJobs } from "@/lib/jobs/store";
import { scheduleText } from "@/lib/jobs/status";

export const Route = createFileRoute("/all-jobs/")({
  head: () => ({
    meta: [
      { title: "All Jobs | Forms Management" },
      { name: "description", content: "PM jobs and the forms linked to them." },
    ],
  }),
  component: Page,
});

function Page() {
  const jobs = useJobs();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [systems, setSystems] = useState<string[]>([]);
  const [status, setStatus] = useState("all");
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs.filter(
      (j) =>
        (j.pm.includes(q) || j.location.toLowerCase().includes(q)) &&
        (!systems.length || systems.includes(j.systemType)) &&
        (status === "all" || (status === "Completed") === j.completed),
    );
  }, [jobs, query, systems, status]);
  const paging = usePagination(shown);

  return (
    <>
      <PageTitle title="All Jobs" />
      <PageToolbar
        query={query}
        onQueryChange={setQuery}
        placeholder="Search by PM no. or location"
        filterGroups={[
          {
            key: "system",
            label: "System type",
            mode: "multi",
            value: systems,
            onChange: setSystems,
            options: [
              { value: "all", label: "All" },
              ...[...new Set(jobs.map((j) => j.systemType))].map((v) => ({ value: v, label: v })),
            ],
          },
          {
            key: "status",
            label: "Status",
            value: status,
            onChange: setStatus,
            options: ["all", "Active", "Completed"].map((v) => ({
              value: v,
              label: v === "all" ? "All" : v,
            })),
          },
        ]}
      />
      {shown.length === 0 ? (
        <EmptyState
          title="No results found."
          description="We didn’t find anything that matches. Please try different keywords."
        />
      ) : (
        <>
          <Table className="min-w-[1000px]">
            <TableHeader>
              <TableRow>
                {["PM No", "Location", "Category/System", "Asset ID", "Type", "Schedule"].map(
                  (h) => (
                    <TableHead key={h}>{h}</TableHead>
                  ),
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {paging.pageItems.map((j) => (
                <TableRow
                  key={j.pm}
                  className="cursor-pointer whitespace-nowrap"
                  onClick={() => void navigate({ to: "/all-jobs/$pm", params: { pm: j.pm } })}
                >
                  <TableCell>
                    <Link to="/all-jobs/$pm" params={{ pm: j.pm }} className="text-primary">
                      {j.pm}
                    </Link>
                  </TableCell>
                  <TableCell>{j.location}</TableCell>
                  <TableCell>
                    {j.category} | {j.systemType}
                  </TableCell>
                  <TableCell>{j.assetId}</TableCell>
                  <TableCell>{j.type}</TableCell>
                  <TableCell>{scheduleText(j)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination {...paging} itemLabel="jobs" className="mt-4" />
        </>
      )}
    </>
  );
}
