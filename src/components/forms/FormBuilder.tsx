import { useBlocker, useNavigate } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { Alert } from "@/components/ds/Alert";
import { Pick } from "@/components/ds/Pick";
import { PageTitle } from "@/components/shell/PageTitle";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DatePicker } from "@/components/ui/date-picker";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { formatDateWithYear } from "@/lib/date-format";
import { copyItems, DEFAULT_SETTINGS } from "@/lib/forms/fields";
import { MAINTENANCE_TYPES, SYSTEM_MODELS, SYSTEM_TYPES } from "@/lib/forms/sample-data";
import { addForm, addVersion, saveForm } from "@/lib/forms/store";
import type { FormTemplate, FormVersion } from "@/lib/forms/types";
import {
  errorMessages,
  validateDraft,
  type DraftErrors,
  type FormDraft,
} from "@/lib/forms/validate";
import {
  latestVersion,
  shiftIso,
  submittedText,
  todayIso,
  totalSubmissions,
} from "@/lib/forms/versions";
import { Check, ChevronDown, ChevronUp } from "@/lib/icons";
import { toast } from "@/lib/toast";
import { FieldsEditor } from "./FieldsEditor";
import { FormPreview } from "./FormPreview";
import { FormSettingsDialog } from "./FormSettingsDialog";
import { SettingsSummary } from "./SettingsSummary";
import { VersionHistory } from "./VersionHistory";

export type BuilderMode =
  | { kind: "new"; source?: FormTemplate }
  | { kind: "edit"; form: FormTemplate; version: FormVersion }
  | { kind: "version"; form: FormTemplate };

const NO_ERRORS: DraftErrors = { byId: {} };

function firstDraft(mode: BuilderMode): FormDraft {
  if (mode.kind === "new")
    return {
      name: "",
      start: "",
      end: "",
      systemType: "",
      maintenanceType: "",
      systemModel: "",
      settings: mode.source?.settings ?? DEFAULT_SETTINGS,
      items: mode.source ? copyItems(latestVersion(mode.source).items) : [],
    };
  const { form } = mode;
  const last = latestVersion(form);
  const tomorrow = shiftIso(todayIso(), 1);
  const dayAfterStart = shiftIso(last.start, 1);
  return {
    name: form.name,
    systemType: form.systemType,
    maintenanceType: form.maintenanceType,
    systemModel: form.systemModel,
    settings: form.settings,
    ...(mode.kind === "edit"
      ? { start: mode.version.start, end: mode.version.end, items: mode.version.items }
      : {
          start: tomorrow > dayAfterStart ? tomorrow : dayAfterStart,
          end: "",
          items: last.items,
        }),
  };
}

export function FormBuilder({ mode }: { mode: BuilderMode }) {
  const navigate = useNavigate();
  const [initial] = useState(() => firstDraft(mode));
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState(NO_ERRORS);
  const [infoOpen, setInfoOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmVersion, setConfirmVersion] = useState(false);
  const saved = useRef(false);

  const form = mode.kind === "new" ? undefined : mode.form;
  const isVersion = mode.kind === "version";
  const last = form ? latestVersion(form) : undefined;
  const nextNumber = (last?.number ?? 0) + 1;
  /** Submitted forms on this version: only its name, end date, settings and field order can change. */
  const limited = mode.kind === "edit" && mode.version.submissions > 0;
  const linkLocked = form ? totalSubmissions(form) > 0 : false;
  const previous =
    mode.kind === "edit"
      ? mode.form.versions.find((v) => v.number === mode.version.number - 1)
      : last;

  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(initial), [draft, initial]);
  const itemsChanged = useMemo(
    () => JSON.stringify(draft.items) !== JSON.stringify(initial.items),
    [draft.items, initial.items],
  );
  const blocker = useBlocker({
    shouldBlockFn: () => dirty && !saved.current,
    enableBeforeUnload: () => dirty && !saved.current,
    withResolver: true,
  });

  const set = (change: Partial<FormDraft>) => {
    const next = { ...draft, ...change };
    setDraft(next);
    // After a failed save, messages go away as soon as they are fixed.
    if (errors !== NO_ERRORS) setErrors(validateDraft(next));
  };

  const toList = () => navigate({ to: "/form-templates" });

  function finish(message: string) {
    saved.current = true;
    toast.success(message);
    void toList();
  }

  function save() {
    const found = validateDraft(draft);
    if (errorMessages(found).length) {
      setErrors(found);
      if (found.name || found.start || found.end || found.systemType) setInfoOpen(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (mode.kind === "new") {
      addForm(draft);
      finish(`“${draft.name.trim()}” saved as v1.`);
    } else if (mode.kind === "edit") {
      saveForm(mode.form.id, mode.version.number, draft);
      finish(`“${draft.name.trim()}” saved. Still v${mode.version.number}.`);
    } else setConfirmVersion(true);
  }

  const messages = errorMessages(errors);
  const title = mode.kind === "new" ? "New form" : isVersion ? "New version" : "Edit form";
  const previewName =
    draft.name.trim() ||
    (mode.kind === "new" && mode.source ? `Copy of ${mode.source.name}` : "Untitled form");
  const versionTag = isVersion ? ` (v${nextNumber})` : "";

  const dates = (
    <>
      <Field
        label={`Effective start date${versionTag}`}
        htmlFor="form-start"
        error={errors.start}
        hint={limited ? "Can’t be changed after forms are submitted." : undefined}
      >
        <DatePicker
          id="form-start"
          placeholder="Select a date"
          value={draft.start}
          onChange={(start) => set({ start })}
          disabled={limited}
          min={previous ? shiftIso(previous.start, 1) : undefined}
        />
      </Field>
      <Field
        label={`Effective end date${versionTag}`}
        htmlFor="form-end"
        optional
        error={errors.end}
      >
        <DatePicker
          id="form-end"
          placeholder="Select a date"
          value={draft.end}
          onChange={(end) => set({ end })}
          min={draft.start || undefined}
        />
      </Field>
    </>
  );

  const info = (
    <section className="rounded-xl border border-border bg-card">
      <button
        type="button"
        aria-expanded={infoOpen}
        onClick={() => setInfoOpen(!infoOpen)}
        className="flex w-full items-center justify-between p-4 text-base font-medium text-primary"
      >
        Form information
        {infoOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>
      {infoOpen && (
        <div className="px-4 pb-4">
          <div className="grid gap-x-2 gap-y-4 sm:grid-cols-2">
            <Field
              label="Form name"
              htmlFor="form-name"
              error={errors.name}
              className="sm:col-span-2"
            >
              <Input
                id="form-name"
                placeholder="Enter a form name..."
                value={draft.name}
                onChange={(e) => set({ name: e.target.value })}
              />
            </Field>
            {dates}
            <Field label="System type" htmlFor="form-system" error={errors.systemType}>
              <Pick
                id="form-system"
                placeholder="Select a system type"
                value={draft.systemType}
                options={SYSTEM_TYPES}
                disabled={linkLocked}
                onChange={(systemType) =>
                  set({
                    systemType,
                    systemModel: systemType === draft.systemType ? draft.systemModel : "",
                  })
                }
              />
            </Field>
            <Field label="Maintenance type" htmlFor="form-maintenance" optional>
              <Pick
                id="form-maintenance"
                placeholder="Select a maintenance type"
                value={draft.maintenanceType}
                options={MAINTENANCE_TYPES}
                disabled={linkLocked}
                onChange={(maintenanceType) => set({ maintenanceType })}
              />
            </Field>
            <Field
              label="System model"
              htmlFor="form-model"
              optional
              className="sm:col-span-2"
              hint={
                linkLocked
                  ? "System type, maintenance type and system model can’t be changed."
                  : undefined
              }
            >
              <Pick
                id="form-model"
                placeholder={
                  draft.systemType ? "Select a system model" : "Select a system type first"
                }
                value={draft.systemModel}
                options={SYSTEM_MODELS[draft.systemType] ?? []}
                disabled={linkLocked || !draft.systemType}
                onChange={(systemModel) => set({ systemModel })}
              />
            </Field>
          </div>
          <hr className="my-4 border-border" />
          <SettingsSummary
            settings={draft.settings}
            action={
              <button
                type="button"
                aria-label="Edit form settings"
                onClick={() => setSettingsOpen(true)}
                className="text-sm text-primary hover:underline"
              >
                Edit
              </button>
            }
          />
        </div>
      )}
    </section>
  );

  const editor = (
    <FieldsEditor
      items={draft.items}
      onChange={(items) => set({ items })}
      errors={errors.byId}
      readOnly={limited}
    />
  );

  return (
    <>
      <PageTitle
        title={title}
        crumbs={[
          { label: "Form Templates", to: "/form-templates" },
          { label: form?.name ?? "New form" },
        ]}
        actions={
          <>
            <Button variant="outline" onClick={() => void toList()}>
              Cancel
            </Button>
            <Button onClick={save} disabled={isVersion && !itemsChanged}>
              <Check /> {isVersion ? `Save as v${nextNumber}` : "Save form"}
            </Button>
          </>
        }
      />
      {messages.length > 0 && (
        <Alert tone="danger" title="Fix these before saving:">
          {messages.map((m) => (
            <p key={m}>{m}</p>
          ))}
        </Alert>
      )}
      {mode.kind === "new" && mode.source && (
        <Alert title={`Cloned from ${mode.source.name}`}>
          Change what differs, then link it to its own system and maintenance type.
        </Alert>
      )}
      {mode.kind === "edit" &&
        (limited ? (
          <Alert
            title={`This form has ${submittedText(mode.version.submissions)}, so editing is limited`}
          >
            You can change the name, end date and settings, and reorder the fields. To change
            anything else, add a new version.
          </Alert>
        ) : (
          <Alert title="No submitted forms yet, so you can change everything">
            Saving keeps v{mode.version.number}.
          </Alert>
        ))}
      {isVersion && last && (
        <>
          <Alert title={`You’re building v${nextNumber} of this form`}>
            Add, change, remove or reorder fields. Saving creates v{nextNumber}; submitted forms
            keep v{last.number}.
          </Alert>
          <section className="mb-4 grid gap-2 rounded-xl border border-border bg-card p-4 sm:grid-cols-2">
            {dates}
          </section>
        </>
      )}
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(300px,360px)]">
        <div className="min-w-0 space-y-4">
          {!isVersion && info}
          {limited && (
            <p className="text-sm text-subtitle">
              You can only reorder fields here. Drag a field by its handle.
            </p>
          )}
          {editor}
        </div>
        <div className="min-w-0 space-y-4">
          <section className="rounded-xl border border-border bg-card p-4">
            <h2 className="text-sm font-medium">Live preview</h2>
            {draft.items.length ? (
              <>
                <p className="my-2 text-base font-medium">{previewName}</p>
                <FormPreview items={draft.items} interactive />
              </>
            ) : (
              <p className="mt-2 text-xs text-subtitle">
                The form appears here as the technician will see it in the PM job.
              </p>
            )}
          </section>
          {form ? (
            <VersionHistory form={form} />
          ) : (
            <section className="rounded-xl border border-border bg-card p-4">
              <h2 className="text-sm font-medium">Versions</h2>
              <p className="mt-2 text-xs text-subtitle">Saving creates v1.</p>
            </section>
          )}
        </div>
      </div>

      {settingsOpen && (
        <FormSettingsDialog
          settings={draft.settings}
          onClose={() => setSettingsOpen(false)}
          onSave={(settings) => {
            set({ settings });
            setSettingsOpen(false);
          }}
        />
      )}
      {confirmVersion && form && last && (
        <ConfirmDialog
          open
          onOpenChange={setConfirmVersion}
          tone="info"
          title={`Save as v${nextNumber}?`}
          description={`v${nextNumber} starts on ${formatDateWithYear(draft.start)}, so v${last.number}’s effective end date changes to ${formatDateWithYear(shiftIso(draft.start, -1))}, the day before.`}
          confirmLabel={`Save as v${nextNumber}`}
          onConfirm={() => {
            addVersion(form.id, draft.start, draft.end, copyItems(draft.items));
            finish(
              `Saved as v${nextNumber}. v${last.number} keeps its ${submittedText(last.submissions)}.`,
            );
          }}
        />
      )}
      {blocker.status === "blocked" && (
        <ConfirmDialog
          open
          onOpenChange={() => blocker.reset()}
          tone="danger"
          title={
            mode.kind === "edit"
              ? "Discard your changes?"
              : `Discard this ${isVersion ? "version" : "form"}?`
          }
          description={
            mode.kind === "edit"
              ? "Everything you changed will be lost."
              : "Everything you entered will be lost."
          }
          cancelLabel="Keep editing"
          confirmLabel="Discard"
          onConfirm={() => blocker.proceed()}
        />
      )}
    </>
  );
}
