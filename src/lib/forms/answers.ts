import { formatDateWithYear } from "@/lib/date-format";
import { allFields } from "./items";
import type { FormField, FormItem } from "./types";

/** Answers by field id. Multi selection keeps a list, every other type one text. */
export type Answers = Record<string, string | string[]>;

export const isAnswered = (value: Answers[string] | undefined) =>
  Array.isArray(value) ? value.length > 0 : !!value?.trim();

/** The follow-up question, when the given answer opens it. */
export const openFollowUp = (f: FormField, answers: Answers) =>
  f.type === "yesno" && f.followUp?.field && answers[f.id] === f.followUp.answer
    ? f.followUp.field
    : null;

function answerError(f: FormField, value: Answers[string] | undefined) {
  if (!isAnswered(value)) return f.required ? "This field is required." : "";
  if (f.type !== "number") return "";
  const n = Number(value);
  if (Number.isNaN(n)) return "Enter a number.";
  if (f.min && n < Number(f.min)) return `Enter ${f.min} or more.`;
  if (f.max && n > Number(f.max)) return `Enter ${f.max} or less.`;
  return "";
}

/** Error message by field id. Empty when the form can be submitted. */
export function validateAnswers(items: FormItem[], answers: Answers): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const f of allFields(items)) {
    const follow = openFollowUp(f, answers);
    for (const x of follow ? [f, follow] : [f]) {
      const error = answerError(x, answers[x.id]);
      if (error) errors[x.id] = error;
    }
  }
  return errors;
}

/** Drops the answers of follow-ups that are closed, so they are never submitted. */
export function visibleAnswers(items: FormItem[], answers: Answers): Answers {
  const hidden = allFields(items)
    .filter((f) => f.followUp?.field && !openFollowUp(f, answers))
    .map((f) => f.followUp?.field?.id);
  return Object.fromEntries(Object.entries(answers).filter(([id]) => !hidden.includes(id)));
}

/** The answer and a small note below it, as printed in the PDF. */
export function answerText(
  f: FormField,
  value: Answers[string] | undefined,
): { text: string; note: string } {
  if (!isAnswered(value))
    return { text: "", note: f.type === "file" ? "No file attached" : "No answer" };
  if (Array.isArray(value)) {
    const left = f.options.filter((o) => !value.includes(o));
    return { text: value.join(", "), note: left.length ? `Not selected: ${left.join(", ")}` : "" };
  }
  const text = value ?? "";
  if (f.type === "date") return { text: formatDateWithYear(text), note: "" };
  if (f.type === "time") return { text, note: "24-hour clock" };
  if (f.type === "number") {
    const unit = f.unit ? ` ${f.unit}` : "";
    return {
      text: text + unit,
      note: f.min && f.max ? `Allowed range: ${f.min} to ${f.max}${unit}` : "",
    };
  }
  if (f.type === "scale")
    return {
      text: `${text} out of ${f.scaleTo}`,
      note: [
        f.startLabel && `${f.scaleFrom} = ${f.startLabel}`,
        f.endLabel && `${f.scaleTo} = ${f.endLabel}`,
      ]
        .filter(Boolean)
        .join(", "),
    };
  return { text, note: "" };
}
