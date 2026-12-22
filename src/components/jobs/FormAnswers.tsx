import { useId } from "react";
import { FormItems, rangeHint } from "@/components/forms/FormPreview";
import { Checkbox } from "@/components/ui/checkbox";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { TimePicker } from "@/components/ui/time-picker";
import { formatDateWithYear } from "@/lib/date-format";
import { openFollowUp, type Answers } from "@/lib/forms/answers";
import type { FormField, FormItem } from "@/lib/forms/types";
import { FileFieldIcon, UploadIcon, X } from "@/lib/icons";
import { cn } from "@/lib/utils";

const hint = "text-xs text-muted-foreground";

function Choice({
  value,
  picked,
  onPick,
  wide = false,
}: {
  value: string;
  picked: boolean;
  onPick: (() => void) | undefined;
  wide?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={!onPick}
      aria-pressed={picked}
      onClick={onPick}
      className={cn(
        "h-9 min-w-9 rounded-md border border-muted-foreground/50 text-sm hover:border-primary disabled:pointer-events-none",
        wide && "px-4",
        picked ? "border-primary bg-primary/20 text-primary" : !onPick && "opacity-40",
      )}
    >
      {value}
    </button>
  );
}

function AnswerInput({
  field: f,
  value,
  onChange,
  labelId,
}: {
  field: FormField;
  value: string | string[];
  onChange: ((v: string | string[]) => void) | undefined;
  labelId: string;
}) {
  const id = useId();
  const text = Array.isArray(value) ? "" : value;
  const list = Array.isArray(value) ? value : [];
  const locked = !onChange;
  switch (f.type) {
    case "yesno":
      return (
        <div role="group" aria-labelledby={labelId} className="flex gap-2">
          {["Yes", "No"].map((a) => (
            <Choice
              key={a}
              wide
              value={a}
              picked={text === a}
              onPick={onChange && (() => onChange(text === a ? "" : a))}
            />
          ))}
        </div>
      );
    case "scale":
      return (
        <div
          role="group"
          aria-labelledby={labelId}
          className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
        >
          {f.startLabel}
          {Array.from({ length: Math.max(0, f.scaleTo - f.scaleFrom + 1) }, (_, i) =>
            String(f.scaleFrom + i),
          ).map((n) => (
            <Choice
              key={n}
              value={n}
              picked={text === n}
              onPick={onChange && (() => onChange(text === n ? "" : n))}
            />
          ))}
          {f.endLabel}
        </div>
      );
    case "single":
      return (
        <RadioGroup
          aria-labelledby={labelId}
          value={text}
          disabled={locked}
          onValueChange={(v) => onChange?.(v)}
          className="gap-1.5"
        >
          {f.options.map((o, i) => (
            <div key={i} className="flex items-center gap-2 text-sm text-subtitle">
              <RadioGroupItem id={`${id}-${i}`} value={o} />
              <label htmlFor={`${id}-${i}`}>{o}</label>
            </div>
          ))}
        </RadioGroup>
      );
    case "multi":
      return (
        <div role="group" aria-labelledby={labelId} className="space-y-1.5">
          {f.options.map((o, i) => (
            <div key={i} className="flex items-center gap-2 text-sm text-subtitle">
              <Checkbox
                className="border-muted-foreground/50"
                id={`${id}-${i}`}
                checked={list.includes(o)}
                disabled={locked}
                onCheckedChange={(c) =>
                  onChange?.(f.options.filter((x) => (x === o ? c === true : list.includes(x))))
                }
              />
              <label htmlFor={`${id}-${i}`}>{o}</label>
            </div>
          ))}
        </div>
      );
    case "number":
      return (
        <>
          <div className="flex items-center gap-2">
            <Input
              aria-labelledby={labelId}
              className="max-w-[338px]"
              inputMode="decimal"
              readOnly={locked}
              placeholder={locked ? "No answer" : "Enter a number"}
              value={text}
              onChange={(e) => onChange?.(e.target.value)}
            />
            {f.unit && <span className="text-sm text-subtitle">{f.unit}</span>}
          </div>
          {rangeHint(f) && <p className={hint}>{rangeHint(f)}</p>}
        </>
      );
    case "date":
      return onChange ? (
        <div className="max-w-[338px]">
          <DatePicker id={id} placeholder="Select a date" value={text} onChange={onChange} />
        </div>
      ) : (
        <Input
          aria-labelledby={labelId}
          readOnly
          className="max-w-[338px]"
          placeholder="No answer"
          value={text && formatDateWithYear(text)}
        />
      );
    case "time":
      return (
        <div className="max-w-[338px]">
          {onChange ? (
            <TimePicker placeholder="Select a time" value={text} onChange={onChange} />
          ) : (
            <Input aria-labelledby={labelId} readOnly placeholder="No answer" value={text} />
          )}
        </div>
      );
    case "file":
      if (text)
        return (
          <p className="flex items-center gap-2 text-sm">
            <FileFieldIcon size={18} className="shrink-0 text-primary" />
            <span className="truncate">{text}</span>
            {onChange && (
              <button type="button" aria-label={`Remove ${text}`} onClick={() => onChange("")}>
                <X className="size-4" />
              </button>
            )}
          </p>
        );
      return onChange ? (
        <>
          <label className="flex min-h-10 cursor-pointer items-center gap-2 rounded-md border border-dashed border-muted-foreground/60 px-4 text-sm text-primary focus-within:ring-2 focus-within:ring-ring">
            <UploadIcon size={20} /> Upload file
            {/* Only the name is kept: the demo has nowhere to store files. */}
            <input
              type="file"
              aria-labelledby={labelId}
              className="sr-only"
              onChange={(e) => onChange(e.target.files?.[0]?.name ?? "")}
            />
          </label>
          <p className={hint}>Any file type.</p>
        </>
      ) : (
        <p className={hint}>No file attached.</p>
      );
    case "long":
      return (
        <Textarea
          aria-labelledby={labelId}
          className="min-h-24"
          readOnly={locked}
          placeholder={locked ? "No answer" : "Type your answer"}
          value={text}
          {...(f.maxChars ? { maxLength: Number(f.maxChars) } : {})}
          onChange={(e) => onChange?.(e.target.value)}
        />
      );
    default:
      return (
        <Input
          aria-labelledby={labelId}
          readOnly={locked}
          placeholder={locked ? "No answer" : "Type your answer"}
          value={text}
          {...(f.maxChars ? { maxLength: Number(f.maxChars) } : {})}
          onChange={(e) => onChange?.(e.target.value)}
        />
      );
  }
}

/** The form with its answers. Leave `onChange` out to only show them. */
export function FormAnswers({
  items,
  answers,
  onChange,
  errors = {},
}: {
  items: FormItem[];
  answers: Answers;
  onChange?: (answers: Answers) => void;
  errors?: Record<string, string>;
}) {
  const question = (f: FormField) => {
    const follow = openFollowUp(f, answers);
    const error = errors[f.id];
    const labelId = `q-${f.id}`;
    return (
      <div key={f.id} className="space-y-2">
        <div
          className={cn(
            "space-y-2 rounded-lg border border-border bg-background p-4",
            error && "border-danger-text",
          )}
          {...(error ? { "data-error": true } : {})}
        >
          <p id={labelId} className="text-sm font-medium">
            {f.label}
            {f.required && (
              <span className="text-danger-text" title="Required">
                {" "}
                *
              </span>
            )}
          </p>
          {f.help && <p className={hint}>{f.help}</p>}
          <AnswerInput
            field={f}
            labelId={labelId}
            value={answers[f.id] ?? (f.type === "multi" ? [] : "")}
            onChange={onChange && ((v) => onChange({ ...answers, [f.id]: v }))}
          />
          {error && (
            <p role="alert" className="text-xs text-danger-text">
              {error}
            </p>
          )}
        </div>
        {follow && <div className="border-l-2 border-primary pl-4">{question(follow)}</div>}
      </div>
    );
  };
  return <FormItems items={items} question={question} />;
}

export const RequiredNote = () => (
  <p className={hint}>
    Fields marked <span className="text-danger-text">*</span> are required.
  </p>
);
