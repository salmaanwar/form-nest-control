import { useId, type ReactNode } from "react";
import { Pick } from "@/components/ds/Pick";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { createField, FIELD_TYPE_NAMES, FOLLOW_UP_TYPES } from "@/lib/forms/fields";
import type { FieldType, FollowUp, FormField } from "@/lib/forms/types";
import { ChevronDown, ChevronUp, CopyIcon, Info, List, Plus, Trash2, X } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { FieldIcon } from "./field-icons";

type Change = (next: FormField) => void;

export function IconPill({
  label,
  onClick,
  danger = false,
  children,
}: {
  label: string;
  onClick: () => void;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "grid h-6 w-10 shrink-0 place-items-center rounded-full bg-secondary hover:brightness-125",
        danger && "text-danger-text",
      )}
    >
      {children}
    </button>
  );
}

function CheckRow({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (c: boolean) => void;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <div className="flex items-center gap-2 text-sm">
      <Checkbox id={id} checked={checked} onCheckedChange={(c) => onChange(c === true)} />
      <label htmlFor={id}>{children}</label>
    </div>
  );
}

function Options({ field, onChange }: { field: FormField; onChange: Change }) {
  const set = (options: string[]) => onChange({ ...field, options });
  return (
    <div className="space-y-2 rounded-lg border border-dashed border-muted-foreground/60 p-4">
      <p className="flex items-center gap-1 text-xs text-subtitle">
        <List size={14} /> Options
      </p>
      {field.options.map((o, i) => (
        <div key={i} className="flex items-center gap-2">
          <Input
            aria-label={`Option ${i + 1}`}
            placeholder={`Option ${i + 1}`}
            value={o}
            onChange={(e) => set(field.options.map((x, n) => (n === i ? e.target.value : x)))}
          />
          {field.options.length > 2 && (
            <button
              type="button"
              aria-label={`Remove option ${i + 1}`}
              onClick={() => set(field.options.filter((_, n) => n !== i))}
              className="grid size-6 shrink-0 place-items-center rounded-full bg-secondary"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      ))}
      <Button type="button" variant="outline" onClick={() => set([...field.options, ""])}>
        <Plus /> Add option
      </Button>
    </div>
  );
}

function NumberConfig({ field: f, onChange }: { field: FormField; onChange: Change }) {
  const id = useId();
  return (
    <div className="grid grid-cols-3 gap-2">
      <Field label="Min" htmlFor={`${id}-min`} optional>
        <Input
          id={`${id}-min`}
          inputMode="decimal"
          value={f.min}
          onChange={(e) => onChange({ ...f, min: e.target.value })}
        />
      </Field>
      <Field label="Max" htmlFor={`${id}-max`} optional>
        <Input
          id={`${id}-max`}
          inputMode="decimal"
          value={f.max}
          onChange={(e) => onChange({ ...f, max: e.target.value })}
        />
      </Field>
      <Field label="Unit" htmlFor={`${id}-unit`} optional>
        <Input
          id={`${id}-unit`}
          placeholder="e.g. W"
          value={f.unit}
          onChange={(e) => onChange({ ...f, unit: e.target.value })}
        />
      </Field>
    </div>
  );
}

function ScaleConfig({ field: f, onChange }: { field: FormField; onChange: Change }) {
  const id = useId();
  return (
    <div className="grid grid-cols-2 gap-2">
      <Field label="From" htmlFor={`${id}-from`}>
        <Pick
          id={`${id}-from`}
          value={String(f.scaleFrom)}
          options={["0", "1"]}
          onChange={(v) => onChange({ ...f, scaleFrom: Number(v) })}
        />
      </Field>
      <Field label="To" htmlFor={`${id}-to`}>
        <Pick
          id={`${id}-to`}
          value={String(f.scaleTo)}
          options={["3", "4", "5", "6", "7", "8", "9", "10"]}
          onChange={(v) => onChange({ ...f, scaleTo: Number(v) })}
        />
      </Field>
      <Field label="Label at start" htmlFor={`${id}-start`} optional>
        <Input
          id={`${id}-start`}
          placeholder="e.g. Poor"
          value={f.startLabel}
          onChange={(e) => onChange({ ...f, startLabel: e.target.value })}
        />
      </Field>
      <Field label="Label at end" htmlFor={`${id}-end`} optional>
        <Input
          id={`${id}-end`}
          placeholder="e.g. Excellent"
          value={f.endLabel}
          onChange={(e) => onChange({ ...f, endLabel: e.target.value })}
        />
      </Field>
    </div>
  );
}

function TypeConfig({ field, onChange }: { field: FormField; onChange: Change }) {
  if (field.type === "single" || field.type === "multi")
    return <Options field={field} onChange={onChange} />;
  if (field.type === "number") return <NumberConfig field={field} onChange={onChange} />;
  if (field.type === "scale") return <ScaleConfig field={field} onChange={onChange} />;
  return null;
}

const FOLLOW_UP_OPTIONS = FOLLOW_UP_TYPES.map((t) => ({ value: t, label: FIELD_TYPE_NAMES[t] }));

function FollowUpConfig({ value, onChange }: { value: FollowUp; onChange: (f: FollowUp) => void }) {
  const id = useId();
  const f = value.field;
  const isText = f?.type === "short" || f?.type === "long";
  const set: Change = (field) => onChange({ ...value, field });
  return (
    <div className="space-y-3 border-l-2 border-primary pl-3">
      <div className="grid grid-cols-2 gap-2">
        <Field label="Show it when the answer is" htmlFor={`${id}-answer`}>
          <Pick
            id={`${id}-answer`}
            value={value.answer}
            options={["Yes", "No"]}
            placeholder="Select an answer"
            onChange={(a) => onChange({ ...value, answer: a === "Yes" ? "Yes" : "No" })}
          />
        </Field>
        <Field label="Field type" htmlFor={`${id}-type`}>
          <Pick
            id={`${id}-type`}
            value={f?.type ?? ""}
            options={FOLLOW_UP_OPTIONS}
            placeholder="Select a type"
            disabled={!!f || !value.answer}
            onChange={(t) => set(createField(t as FieldType))}
          />
        </Field>
      </div>
      {f && (
        <>
          <div className="space-y-2 rounded-lg bg-secondary/60 p-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              <FieldIcon type={f.type} />
              <span className="flex-1">{FIELD_TYPE_NAMES[f.type]}</span>
              <button
                type="button"
                aria-label="Delete follow-up"
                title="Delete follow-up"
                onClick={() => onChange({ answer: value.answer, field: null })}
                className="grid size-8 place-items-center text-danger-text"
              >
                <Trash2 size={16} />
              </button>
            </div>
            <Input
              aria-label="Follow-up question"
              placeholder="Type the follow-up question"
              value={f.label}
              onChange={(e) => set({ ...f, label: e.target.value })}
            />
            <div className={cn("grid gap-2", isText && "grid-cols-2")}>
              <Input
                aria-label="Follow-up help text"
                placeholder="Help text (optional)"
                value={f.help}
                onChange={(e) => set({ ...f, help: e.target.value })}
              />
              {isText && (
                <Input
                  aria-label="Follow-up max characters"
                  placeholder="Max characters"
                  inputMode="numeric"
                  value={f.maxChars}
                  onChange={(e) => set({ ...f, maxChars: e.target.value })}
                />
              )}
            </div>
            <TypeConfig field={f} onChange={set} />
            <CheckRow checked={f.required} onChange={(required) => set({ ...f, required })}>
              Required
            </CheckRow>
          </div>
          <p className="flex gap-1.5 text-xs text-subtitle">
            <Info size={14} className="mt-0.5 shrink-0" />
            To change the field type, delete this follow-up and add a new one. What you entered here
            will be lost.
          </p>
        </>
      )}
    </div>
  );
}

export function FieldCard({
  field: f,
  grip,
  open,
  onToggle,
  onChange,
  onCopy,
  onDelete,
  error,
  readOnly,
  inSection,
}: {
  field: FormField;
  grip: ReactNode;
  open: boolean;
  onToggle: () => void;
  onChange: Change;
  onCopy: () => void;
  onDelete: () => void;
  error?: string | undefined;
  /** Forms with submitted forms: the card can only be moved. */
  readOnly: boolean;
  inSection: boolean;
}) {
  const id = useId();
  const isText = f.type === "short" || f.type === "long";
  const title = f.label.trim() || "Untitled field";
  const help = (
    <Field label="Help text" htmlFor={`${id}-help`} optional>
      <Input
        id={`${id}-help`}
        placeholder="Optional instruction"
        value={f.help}
        onChange={(e) => onChange({ ...f, help: e.target.value })}
      />
    </Field>
  );
  const label = (
    <Field label="Question label" htmlFor={`${id}-label`}>
      <Input
        id={`${id}-label`}
        placeholder="Type the question"
        value={f.label}
        onChange={(e) => onChange({ ...f, label: e.target.value })}
      />
    </Field>
  );
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card",
        inSection && "bg-background",
        open && "border-primary",
        error && "border-danger-text",
      )}
    >
      <div className={cn("flex items-center gap-2 px-3 py-2", open && "border-b border-border")}>
        {grip}
        <FieldIcon type={f.type} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium" title={title}>
            {title}
          </p>
          <p className="text-xs text-subtitle">{FIELD_TYPE_NAMES[f.type]}</p>
        </div>
        {!readOnly && (
          <>
            <IconPill label="Copy field" onClick={onCopy}>
              <CopyIcon size={16} />
            </IconPill>
            <IconPill label="Delete field" onClick={onDelete} danger>
              <Trash2 size={16} />
            </IconPill>
            <button
              type="button"
              aria-expanded={open}
              aria-label={`${open ? "Collapse" : "Expand"} ${title}`}
              onClick={onToggle}
              className="grid size-8 shrink-0 place-items-center"
            >
              {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
          </>
        )}
      </div>
      {error && (
        <p role="alert" className="px-4 py-1.5 text-xs text-danger-text">
          {error}
        </p>
      )}
      {open && !readOnly && (
        <div className="space-y-4 p-4">
          {isText ? (
            <>
              {label}
              <div className="grid gap-2 sm:grid-cols-[1fr_170px]">
                {help}
                <Field label="Max characters" htmlFor={`${id}-max`} optional>
                  <Input
                    id={`${id}-max`}
                    inputMode="numeric"
                    placeholder="e.g. 500"
                    value={f.maxChars}
                    onChange={(e) => onChange({ ...f, maxChars: e.target.value })}
                  />
                </Field>
              </div>
            </>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {label}
              {help}
            </div>
          )}
          <TypeConfig field={f} onChange={onChange} />
          <CheckRow checked={f.required} onChange={(required) => onChange({ ...f, required })}>
            Required
          </CheckRow>
          {f.type === "yesno" && (
            <>
              <CheckRow
                checked={!!f.followUp}
                onChange={(on) =>
                  onChange({ ...f, followUp: on ? { answer: "", field: null } : null })
                }
              >
                Ask a follow-up question
              </CheckRow>
              {f.followUp && (
                <FollowUpConfig
                  value={f.followUp}
                  onChange={(followUp) => onChange({ ...f, followUp })}
                />
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
