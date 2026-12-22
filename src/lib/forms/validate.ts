import { allFields, sectionsOf } from "./items";
import type { FormField, FormItem, FormSettings } from "./types";

export interface FormDraft {
  name: string;
  start: string;
  end: string;
  systemType: string;
  maintenanceType: string;
  systemModel: string;
  settings: FormSettings;
  items: FormItem[];
}

export interface DraftErrors {
  name?: string;
  start?: string;
  end?: string;
  systemType?: string;
  items?: string;
  /** Message per field id or section id. */
  byId: Record<string, string>;
}

function numberError(f: FormField) {
  const min = f.min.trim();
  const max = f.max.trim();
  if ((min && Number.isNaN(Number(min))) || (max && Number.isNaN(Number(max))))
    return "Min and max must be numbers.";
  if (min && max && Number(min) >= Number(max)) return "Max must be higher than min.";
  return "";
}

export function fieldError(f: FormField): string {
  if (!f.label.trim()) return "Every field needs a question.";
  if (f.type === "single" || f.type === "multi") {
    const filled = f.options.map((o) => o.trim()).filter(Boolean);
    if (filled.length < 2) return "Add at least 2 options.";
    if (filled.length < f.options.length) return "Fill in or remove the empty option.";
    if (new Set(filled.map((o) => o.toLowerCase())).size < filled.length)
      return "Two options have the same name.";
  }
  if (f.type === "number") return numberError(f);
  if (f.type === "scale" && f.scaleFrom >= f.scaleTo) return "“To” must be higher than “From”.";
  if (f.maxChars.trim() && !/^[1-9]\d*$/.test(f.maxChars.trim()))
    return "Max characters must be a whole number.";
  if (f.followUp) {
    if (!f.followUp.answer || !f.followUp.field)
      return "Choose the answer and the field type of the follow-up.";
    const inner = fieldError(f.followUp.field);
    if (inner)
      return inner === "Every field needs a question."
        ? "The follow-up needs a question."
        : `Follow-up: ${inner}`;
  }
  return "";
}

export function validateDraft(draft: FormDraft): DraftErrors {
  const errors: DraftErrors = { byId: {} };
  if (!draft.name.trim()) errors.name = "Enter a form name.";
  if (!draft.start) errors.start = "Select a start date.";
  if (draft.start && draft.end && draft.end < draft.start)
    errors.end = "The end date can’t be before the start date.";
  if (!draft.systemType) errors.systemType = "Select a system type.";
  const fields = allFields(draft.items);
  if (!fields.length) errors.items = "Add at least one field.";
  for (const f of fields) {
    const message = fieldError(f);
    if (message) errors.byId[f.id] = message;
  }
  for (const s of sectionsOf(draft.items))
    if (!s.name.trim()) errors.byId[s.id] = "Every section needs a name.";
  return errors;
}

export function errorMessages(e: DraftErrors): string[] {
  const top = [e.name, e.start, e.end, e.systemType, e.items].filter((m): m is string => !!m);
  return [...new Set([...top, ...Object.values(e.byId)])];
}
