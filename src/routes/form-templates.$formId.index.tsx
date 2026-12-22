import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { DeleteFormDialog } from "@/components/forms/DeleteFormDialog";
import { FormNotFound } from "@/components/forms/FormNotFound";
import { FormPreview } from "@/components/forms/FormPreview";
import { SettingsSummary } from "@/components/forms/SettingsSummary";
import { VersionHistory } from "@/components/forms/VersionHistory";
import { Alert } from "@/components/ds/Alert";
import { Pick } from "@/components/ds/Pick";
import { PageTitle } from "@/components/shell/PageTitle";
import { StatusPill } from "@/components/TableRowActions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatDateWithYear } from "@/lib/date-format";
import { countText } from "@/lib/forms/items";
import { deleteForm, deleteLatestVersion, useForm } from "@/lib/forms/store";
import {
  currentVersion,
  isActive,
  latestVersion,
  versionLabel,
  versionState,
} from "@/lib/forms/versions";
import {
  ChecklistIcon,
  CopyIcon,
  DateFieldIcon,
  EditAction,
  ExportIcon,
  MenuDots,
  Plus,
  SystemIcon,
  Check,
  Trash2,
} from "@/lib/icons";
import { toast } from "@/lib/toast";

export const Route = createFileRoute("/form-templates/$formId/")({
  head: () => ({
    meta: [
      { title: "View form | Forms Management" },
      { name: "description", content: "A form template, its details and its versions." },
    ],
  }),
  component: Page,
});

function Detail({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
        {icon}
      </span>
      <div>
        <dt className="text-sm text-subtitle">{label}</dt>
        <dd className="text-sm font-medium">{value}</dd>
      </div>
    </div>
  );
}

function Page() {
  const { formId } = Route.useParams();
  const form = useForm(formId);
  const navigate = useNavigate();
  const [picked, setPicked] = useState<number | null>(null);
  const [popup, setPopup] = useState<"form" | "version" | null>(null);
  if (!form) return <FormNotFound />;

  const current = currentVersion(form);
  const version = form.versions.find((v) => v.number === picked) ?? current;
  const state = versionState(form, version);
  const next = form.versions.find((v) => v.number === version.number + 1);
  const canAddVersion = version.submissions > 0 && latestVersion(form).number === current.number;
  const params = { formId: form.id };

  return (
    <>
      <PageTitle
        title="View form"
        crumbs={[{ label: "Form Templates", to: "/form-templates" }, { label: form.name }]}
        actions={
          <>
            <Pick
              label="Version"
              className="w-56"
              value={String(version.number)}
              onChange={(v) => setPicked(Number(v))}
              options={[...form.versions]
                .reverse()
                .map((v) => ({ value: String(v.number), label: versionLabel(form, v) }))}
            />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Actions">
                  <MenuDots className="rotate-90" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                {state !== "old" && (
                  <DropdownMenuItem
                    onSelect={() =>
                      void navigate({
                        to: "/form-templates/$formId/edit",
                        params,
                        search: { version: version.number },
                      })
                    }
                  >
                    <EditAction /> Edit
                  </DropdownMenuItem>
                )}
                {state === "current" && (
                  <DropdownMenuItem
                    onSelect={() =>
                      void navigate({ to: "/form-templates/new", search: { clone: form.id } })
                    }
                  >
                    <CopyIcon /> Clone
                  </DropdownMenuItem>
                )}
                {state === "current" && canAddVersion && (
                  <DropdownMenuItem
                    onSelect={() =>
                      void navigate({ to: "/form-templates/$formId/new-version", params })
                    }
                  >
                    <Plus /> Add new version
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  onSelect={() =>
                    void navigate({
                      to: "/form-templates/$formId/pdf",
                      params,
                      search: { version: version.number },
                    })
                  }
                >
                  <ExportIcon /> Export
                </DropdownMenuItem>
                {state === "current" && (
                  <DropdownMenuItem className="text-danger-text" onSelect={() => setPopup("form")}>
                    <Trash2 /> Delete form
                  </DropdownMenuItem>
                )}
                {state === "upcoming" && (
                  <DropdownMenuItem
                    className="text-danger-text"
                    onSelect={() => setPopup("version")}
                  >
                    <Trash2 /> Delete version
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        }
      />
      {state === "old" && next && (
        <Alert title="You’re viewing an old version">
          v{next.number} replaced it on {formatDateWithYear(next.start)}. You can only view or
          export v{version.number}.
        </Alert>
      )}
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(300px,360px)]">
        <section className="min-w-0 rounded-xl border border-border bg-card p-4">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <h2 className="text-base font-medium">{form.name}</h2>
            <StatusPill isActive={isActive(version)} />
            <Badge className="ml-auto">{countText(version.items)}</Badge>
          </div>
          <FormPreview items={version.items} showFollowUps />
        </section>
        <div className="space-y-4">
          <section className="rounded-xl border border-border bg-card p-4">
            <h2 className="mb-4 text-sm font-medium">Details</h2>
            <dl className="space-y-4">
              <Detail icon={<SystemIcon />} label="System type" value={form.systemType} />
              <Detail
                icon={<SystemIcon />}
                label="Maintenance type"
                value={form.maintenanceType || "—"}
              />
              <Detail icon={<SystemIcon />} label="System model" value={form.systemModel || "—"} />
              <Detail
                icon={<DateFieldIcon />}
                label="Effective start"
                value={formatDateWithYear(version.start)}
              />
              <Detail
                icon={<DateFieldIcon />}
                label="Effective end"
                value={formatDateWithYear(version.end, "No end date")}
              />
              <Detail icon={<ChecklistIcon />} label="Assigned jobs" value={form.assignedJobs} />
              <Detail icon={<Check size={20} />} label="Submissions" value={version.submissions} />
            </dl>
          </section>
          <section className="rounded-xl border border-border bg-card p-4">
            <SettingsSummary settings={form.settings} />
          </section>
          <VersionHistory form={form} />
        </div>
      </div>
      {popup === "form" && (
        <DeleteFormDialog
          form={form}
          onClose={() => setPopup(null)}
          onConfirm={() => {
            toast.success("Form deleted.");
            void navigate({ to: "/form-templates" }).then(() => deleteForm(form.id));
          }}
        />
      )}
      {popup === "version" && (
        <ConfirmDialog
          open
          onOpenChange={() => setPopup(null)}
          tone="danger"
          title={`Delete v${version.number}?`}
          description={`v${version.number} hasn’t started yet. v${version.number - 1} gets its earlier end date back. This can’t be undone.`}
          cancelLabel="Keep it"
          confirmLabel="Delete version"
          onConfirm={() => {
            toast.success(`v${version.number} deleted.`);
            void navigate({ to: "/form-templates" }).then(() => deleteLatestVersion(form.id));
          }}
        />
      )}
    </>
  );
}
