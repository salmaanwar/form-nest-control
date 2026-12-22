import { useState, type ReactNode } from "react";
import { DateFieldIcon, TimeFieldIcon, UploadIcon } from "@/lib/icons";
import type { FormField, FormItem } from "@/lib/forms/types";
import { cn } from "@/lib/utils";

const box =
  "flex min-h-10 w-full items-center justify-between rounded-md border border-input px-3 text-sm text-muted-foreground";

export function rangeHint(f: FormField) {
  const unit = f.unit ? ` ${f.unit}` : "";
  if (f.min && f.max) return `Allowed range: ${f.min} to ${f.max}${unit}`;
  if (f.min) return `At least ${f.min}${unit}`;
  if (f.max) return `At most ${f.max}${unit}`;
  return "";
}

function Hint({ children }: { children: ReactNode }) {
  return <p className="text-xs text-muted-foreground">{children}</p>;
}

function Answer({
  field: f,
  answer,
  onAnswer,
}: {
  field: FormField;
  answer: string;
  onAnswer: ((a: string) => void) | undefined;
}) {
  const range = f.type === "number" ? rangeHint(f) : "";
  switch (f.type) {
    case "yesno":
      return (
        <div className="flex gap-2">
          {["Yes", "No"].map((a) => (
            <button
              key={a}
              type="button"
              disabled={!onAnswer}
              aria-pressed={answer === a}
              onClick={() => onAnswer?.(answer === a ? "" : a)}
              className={cn(
                "h-9 rounded-md border border-input px-4 text-sm disabled:cursor-default",
                answer === a && "border-primary bg-primary/20",
              )}
            >
              {a}
            </button>
          ))}
        </div>
      );
    case "single":
    case "multi":
      return (
        <ul className="space-y-1.5">
          {f.options.map((o, i) => (
            <li key={i} className="flex items-center gap-2 text-sm text-subtitle">
              <span
                aria-hidden
                className={cn(
                  "size-5 shrink-0 border-2 border-muted-foreground",
                  f.type === "single" ? "rounded-full" : "rounded",
                )}
              />
              {o || `Option ${i + 1}`}
            </li>
          ))}
        </ul>
      );
    case "number":
      return (
        <>
          <div className="flex items-center gap-2">
            <span className={box}>Enter a number</span>
            {f.unit && <span className="text-sm text-subtitle">{f.unit}</span>}
          </div>
          {range && <Hint>{range}</Hint>}
        </>
      );
    case "scale":
      return (
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {f.startLabel}
          {Array.from({ length: Math.max(0, f.scaleTo - f.scaleFrom + 1) }, (_, i) => (
            <span
              key={i}
              className="grid size-9 place-items-center rounded-md border border-input text-sm text-foreground"
            >
              {f.scaleFrom + i}
            </span>
          ))}
          {f.endLabel}
        </div>
      );
    case "date":
      return (
        <span className={box}>
          Select a date <DateFieldIcon size={16} />
        </span>
      );
    case "time":
      return (
        <span className={box}>
          Select a time <TimeFieldIcon size={16} />
        </span>
      );
    case "file":
      return (
        <>
          <span className="flex min-h-10 items-center gap-2 rounded-md border border-dashed border-muted-foreground/60 px-4 text-sm text-primary">
            <UploadIcon size={20} /> Upload file
          </span>
          <Hint>Any file type.</Hint>
        </>
      );
    default:
      return (
        <>
          <span className={cn(box, f.type === "long" && "min-h-24 items-start py-2.5")}>
            Type your answer
          </span>
          {f.maxChars && <Hint>Up to {f.maxChars} characters</Hint>}
        </>
      );
  }
}

function Question({
  field: f,
  showFollowUps,
  interactive,
}: {
  field: FormField;
  showFollowUps: boolean;
  interactive: boolean;
}) {
  const [answer, setAnswer] = useState("");
  const follow = f.type === "yesno" ? f.followUp : null;
  return (
    <>
      <div className="space-y-2 rounded-lg border border-border bg-background p-4">
        <p className="text-sm font-medium">
          {f.label.trim() || "Untitled question"}
          {f.required && (
            <span className="text-danger-text" title="Required">
              {" "}
              *
            </span>
          )}
        </p>
        {f.help && <Hint>{f.help}</Hint>}
        <Answer field={f} answer={answer} onAnswer={interactive ? setAnswer : undefined} />
      </div>
      {follow?.field && (showFollowUps || answer === follow.answer) && (
        <div className="space-y-2 border-l-2 border-primary pl-4">
          <p className="text-xs text-primary">
            Follow-up · shown when the answer is {follow.answer}
          </p>
          <Question field={follow.field} showFollowUps={false} interactive={false} />
        </div>
      )}
    </>
  );
}

/** The questions in order. The only place that decides how a section looks, on every page. */
export function FormItems({
  items,
  question,
}: {
  items: FormItem[];
  question: (field: FormField) => ReactNode;
}) {
  return (
    <div className="space-y-2">
      {items.map((item) =>
        item.kind === "field" ? (
          question(item.field)
        ) : (
          <section key={item.section.id} className="space-y-2 py-3">
            <h3 className="text-sm font-medium">{item.section.name || "Untitled section"}</h3>
            {item.section.fields.map(question)}
          </section>
        ),
      )}
    </div>
  );
}

/** The form as the technician sees it, in the live preview and on View form. */
export function FormPreview({
  items,
  showFollowUps = false,
  interactive = false,
}: {
  items: FormItem[];
  showFollowUps?: boolean;
  interactive?: boolean;
}) {
  return (
    <FormItems
      items={items}
      question={(f) => (
        <Question key={f.id} field={f} showFollowUps={showFollowUps} interactive={interactive} />
      )}
    />
  );
}
