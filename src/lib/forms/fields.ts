import type { FieldType, FormField, FormItem, FormSettings } from "./types";

let counter = 0;
export function newId(prefix: string) {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter}`;
}

export const FIELD_TYPE_NAMES: Record<FieldType, string> = {
  short: "Short text",
  long: "Long text",
  yesno: "Yes / No",
  single: "Single selection",
  multi: "Multi selection",
  number: "Number",
  scale: "Linear scale",
  date: "Date",
  time: "Time",
  file: "File upload",
};

export const FIELD_TYPE_GROUPS: {
  label: string;
  types: { type: FieldType; description: string }[];
}[] = [
  {
    label: "Text",
    types: [
      { type: "short", description: "One-line answer" },
      { type: "long", description: "Multi-line answer" },
    ],
  },
  {
    label: "Choice",
    types: [
      { type: "yesno", description: "Pass or fail check" },
      { type: "single", description: "Pick one, options visible" },
      { type: "multi", description: "Pick one or more" },
    ],
  },
  {
    label: "Value",
    types: [
      { type: "number", description: "Reading or measurement" },
      { type: "scale", description: "Rate, e.g. 1 to 5" },
    ],
  },
  {
    label: "Date and time",
    types: [
      { type: "date", description: "Pick a day" },
      { type: "time", description: "Pick a time" },
    ],
  },
  { label: "Media", types: [{ type: "file", description: "Any file type" }] },
];

/** A follow-up can be any type except another Yes / No with its own follow-up. */
export const FOLLOW_UP_TYPES: FieldType[] = [
  "short",
  "long",
  "single",
  "multi",
  "number",
  "scale",
  "date",
  "time",
  "file",
];

export function createField(type: FieldType, values: Partial<FormField> = {}): FormField {
  return {
    id: newId("field"),
    type,
    label: "",
    help: "",
    required: false,
    maxChars: "",
    options: type === "single" || type === "multi" ? ["", ""] : [],
    min: "",
    max: "",
    unit: "",
    scaleFrom: 1,
    scaleTo: 5,
    startLabel: "",
    endLabel: "",
    followUp: null,
    ...values,
  };
}

/** Copy of a field, and of its follow-up, with new ids. */
export function copyField(field: FormField): FormField {
  return {
    ...field,
    id: newId("field"),
    options: [...field.options],
    followUp: field.followUp
      ? {
          ...field.followUp,
          field: field.followUp.field ? copyField(field.followUp.field) : null,
        }
      : null,
  };
}

export function copyItems(items: FormItem[]): FormItem[] {
  return items.map((item) =>
    item.kind === "field"
      ? { kind: "field", field: copyField(item.field) }
      : {
          kind: "section",
          section: {
            id: newId("section"),
            name: item.section.name,
            fields: item.section.fields.map(copyField),
          },
        },
  );
}

export const DEFAULT_SETTINGS: FormSettings = {
  completion: "optional",
  afterDays: 3,
  opens: "before",
  openDays: 5,
  overdue: false,
  overdueDays: 2,
};

export const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

export function completionText(s: FormSettings) {
  if (s.completion === "after")
    return `After the schedule ends with a duration: ${days(s.afterDays)}`;
  return s.completion === "blocks" ? "Blocks completion" : "Optional";
}

export function opensText(s: FormSettings) {
  if (s.opens === "on") return "On the schedule start";
  if (s.opens === "before") return "Before the schedule start";
  return `Opens ${days(s.openDays)} before${s.overdue ? `, overdue after ${days(s.overdueDays)}` : ""}`;
}
