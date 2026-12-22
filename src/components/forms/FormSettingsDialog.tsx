import { useId, useState, type ReactNode } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { FormDialog } from "@/components/ui/form-dialog";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { days } from "@/lib/forms/fields";
import type { FormSettings } from "@/lib/forms/types";
import { HelpCircle } from "@/lib/icons";
import { cn } from "@/lib/utils";

function Option({
  name,
  checked,
  onPick,
  title,
  description,
  children,
}: {
  name: string;
  checked: boolean;
  onPick: () => void;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border p-4",
        checked ? "border-primary bg-primary/20" : "border-border",
      )}
    >
      <label className="flex cursor-pointer gap-2">
        <input
          type="radio"
          name={name}
          checked={checked}
          onChange={onPick}
          className="mt-0.5 size-4 shrink-0 accent-primary"
        />
        <span>
          <span className="block text-sm">{title}</span>
          <span className={cn("mt-1 block text-xs", !checked && "text-subtitle")}>
            {description}
          </span>
        </span>
      </label>
      {checked && children && <div className="ml-6 mt-2 space-y-3">{children}</div>}
    </div>
  );
}

function DaysInput({
  value,
  onChange,
  before,
  after,
  invalid,
}: {
  value: string;
  onChange: (v: string) => void;
  before: string;
  after: string;
  invalid: boolean;
}) {
  return (
    <label className="flex items-center gap-2 text-xs text-subtitle">
      {before}
      <Input
        inputMode="numeric"
        value={value}
        aria-invalid={invalid}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 3))}
        className="w-16 bg-background"
      />
      {after}
    </label>
  );
}

const ErrorText = ({ children }: { children: ReactNode }) => (
  <p role="alert" className="text-xs text-danger-text">
    {children}
  </p>
);

/** Mount it only while open, so every opening starts from the saved settings. */
export function FormSettingsDialog({
  settings,
  onClose,
  onSave,
}: {
  settings: FormSettings;
  onClose: () => void;
  onSave: (s: FormSettings) => void;
}) {
  const id = useId();
  const [s, setS] = useState(settings);
  const [after, setAfter] = useState(String(settings.afterDays));
  const [open, setOpen] = useState(String(settings.openDays));
  const [overdue, setOverdue] = useState(String(settings.overdueDays));

  const afterBad = s.completion === "after" && Number(after) < 1;
  const openBad = s.opens === "duration" && Number(open) < 1;
  const overdueOn = s.opens === "duration" && s.overdue;
  const overdueBad = overdueOn && (Number(overdue) < 1 || Number(overdue) >= Number(open));

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title="Form settings"
      submitLabel="Save settings"
      submitDisabled={afterBad || openBad || overdueBad}
      onSubmit={() =>
        onSave({
          ...s,
          afterDays: Number(after) || settings.afterDays,
          openDays: Number(open) || settings.openDays,
          overdueDays: Number(overdue) || settings.overdueDays,
        })
      }
    >
      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">Completion rule</legend>
        <Option
          name={`${id}-completion`}
          checked={s.completion === "optional"}
          onPick={() => setS({ ...s, completion: "optional" })}
          title="Optional"
          description="Technicians can skip this form. The PM can be completed without it and is never flagged."
        />
        <Option
          name={`${id}-completion`}
          checked={s.completion === "after"}
          onPick={() => setS({ ...s, completion: "after" })}
          title="After schedule end with a duration"
          description="The PM can be completed without it. If still unfilled after the margin, the PM is flagged Completed with Overdue."
        >
          <DaysInput
            before="Flag Completed with Overdue after"
            after="days"
            value={after}
            onChange={setAfter}
            invalid={afterBad}
          />
          {afterBad && <ErrorText>Enter at least 1 day.</ErrorText>}
        </Option>
        <Option
          name={`${id}-completion`}
          checked={s.completion === "blocks"}
          onPick={() => setS({ ...s, completion: "blocks" })}
          title="Blocks completion"
          description="The PM can’t be moved to Completed until this form is submitted. Submitted after the date → Overdue."
        />
      </fieldset>
      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">Form opens</legend>
        <Option
          name={`${id}-opens`}
          checked={s.opens === "before"}
          onPick={() => setS({ ...s, opens: "before" })}
          title="Before the schedule start"
          description="No duration. The form can be filled any time before the schedule start."
        />
        <Option
          name={`${id}-opens`}
          checked={s.opens === "on"}
          onPick={() => setS({ ...s, opens: "on" })}
          title="On the schedule start"
          description="The form opens on the schedule start date. The opening date moves with the schedule when the PM is rescheduled."
        />
        <Option
          name={`${id}-opens`}
          checked={s.opens === "duration"}
          onPick={() => setS({ ...s, opens: "duration" })}
          title="Before the schedule start, with a duration"
          description="Opens a set number of days before the schedule start and must be submitted within that period."
        >
          <p className="text-sm font-medium">Opening period</p>
          <DaysInput
            before="Opens"
            after="days before the schedule start"
            value={open}
            onChange={setOpen}
            invalid={openBad}
          />
          {openBad && <ErrorText>Enter at least 1 day.</ErrorText>}
          <div className="flex items-center gap-2 text-sm">
            <Checkbox
              id={`${id}-overdue`}
              checked={s.overdue}
              onCheckedChange={(c) => setS({ ...s, overdue: c === true })}
            />
            <label htmlFor={`${id}-overdue`}>Set an overdue duration</label>
            <Tooltip>
              <TooltipTrigger asChild>
                <button type="button" aria-label="About the overdue duration">
                  <HelpCircle size={16} />
                </button>
              </TooltipTrigger>
              <TooltipContent className="max-w-44 text-xs">
                Must be less than the opening period.
              </TooltipContent>
            </Tooltip>
          </div>
          {s.overdue && (
            <>
              <DaysInput
                before="Overdue"
                after="days after it opens"
                value={overdue}
                onChange={setOverdue}
                invalid={overdueBad}
              />
              {overdueBad ? (
                <ErrorText>Enter at least 1 day, and less than the opening period.</ErrorText>
              ) : (
                <p className="text-xs text-subtitle">
                  Due {days(Number(open) - Number(overdue))} before the schedule start.
                </p>
              )}
            </>
          )}
        </Option>
      </fieldset>
    </FormDialog>
  );
}
