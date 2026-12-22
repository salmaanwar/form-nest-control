import { useMemo, useState, type ReactNode } from "react";
import { SegmentedControl } from "@/components/ds/SegmentedControl";
import { TablePagination, usePagination } from "@/components/TablePagination";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NOW, type OverviewForm } from "@/lib/overview/data";
import {
  dateTime,
  GROUPS,
  rightNow,
  TABS,
  timing,
  type GroupKey,
  type NowRow,
} from "@/lib/overview/stats";
import { cn } from "@/lib/utils";

/** Everything late or due soon today: 3 tabs, each with 2 lists. */
export function RightNow({
  forms,
  noForms,
}: {
  forms: OverviewForm[];
  /** No form is assigned to any PM job yet. */
  noForms: boolean;
}) {
  const rows = useMemo(() => rightNow(forms), [forms]);
  const [group, setGroup] = useState<GroupKey>("overdue-before");
  const tab = TABS.find((t) => (t.groups as readonly GroupKey[]).includes(group)) ?? TABS[0];

  // The story text speaks for the whole tab, so it fits only when both of its lists are empty
  const empty =
    tab.key === "jobs" && tab.groups.some((g) => rows[g].length)
      ? "No jobs here right now."
      : tab.empty;

  return (
    <Tabs
      value={tab.key}
      onValueChange={(key) => setGroup(TABS.find((t) => t.key === key)?.groups[0] ?? group)}
      className="rounded-2xl bg-card p-6"
    >
      <TabsList className="overflow-x-auto overflow-y-hidden">
        {TABS.map((t) => (
          <TabsTrigger key={t.key} value={t.key}>
            {t.label}
            <Badge variant="active" className="h-5 min-w-5 justify-center px-1.5 tabular-nums">
              {t.groups.reduce((n, g) => n + rows[g].length, 0)}
            </Badge>
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value={tab.key} className="mt-4">
        <SegmentedControl
          ariaLabel={tab.label}
          value={group}
          onChange={setGroup}
          className="max-w-full"
          segments={tab.groups.map((g) => ({
            value: g as GroupKey,
            label: `${GROUPS[g].label} (${rows[g].length})`,
          }))}
        />
        <p className="mb-4 mt-2 text-sm text-subtitle">{GROUPS[group].description}</p>
        {noForms ? (
          <Empty title="No forms to follow yet.">
            Forms appear here once they are assigned to PM jobs.
          </Empty>
        ) : rows[group].length ? (
          <NowTable key={group} rows={rows[group]} tab={tab} />
        ) : (
          <Empty title={empty} />
        )}
      </TabsContent>
    </Tabs>
  );
}

function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl bg-background px-4 py-12 text-center text-sm">
      <p className="font-medium">{title}</p>
      {children && <p className="mt-1 text-subtitle">{children}</p>}
    </div>
  );
}

function NowTable({ rows, tab }: { rows: NowRow[]; tab: (typeof TABS)[number] }) {
  const paging = usePagination(rows, 5);
  return (
    <>
      <Table className="min-w-[860px] table-fixed [--table-row-bg:var(--background)]">
        <TableHeader>
          <TableRow>
            {[tab.statusHead, "PM job", tab.formHead, "Due", "Timing"].map((h) => (
              <TableHead key={h}>{h}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {paging.pageItems.map(({ job, forms, badge: [variant, label] }) => (
            <TableRow key={job.pm + forms[0]?.template.name}>
              <TableCell>
                <Badge variant={variant}>{label}</Badge>
              </TableCell>
              <TableCell>
                <p className="font-medium">{job.pm}</p>
                <p className="text-xs text-muted-foreground">
                  {job.system} · {job.maintenance}
                </p>
              </TableCell>
              <TableCell>
                {forms.map((f) => (
                  <p key={f.template.name} className="truncate" title={f.template.name}>
                    {f.template.name}
                  </p>
                ))}
              </TableCell>
              <TableCell>
                {forms.map((f) => (
                  <p key={f.template.name}>{dateTime(f.due ?? 0)}</p>
                ))}
              </TableCell>
              <TableCell>
                {forms.map((f) => (
                  <p key={f.template.name} className={cn((f.due ?? 0) < NOW && "text-danger-text")}>
                    {timing(f.due ?? 0)}
                  </p>
                ))}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {paging.pageCount > 1 && (
        <TablePagination {...paging} itemLabel={tab.unit} className="mt-4" />
      )}
    </>
  );
}
