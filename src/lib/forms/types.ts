export type FieldType =
  "short" | "long" | "yesno" | "single" | "multi" | "number" | "scale" | "date" | "time" | "file";

export interface FollowUp {
  /** Empty until the user picks an answer. */
  answer: "" | "Yes" | "No";
  /** Empty until both the answer and the field type are picked. */
  field: FormField | null;
}

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  help: string;
  required: boolean;
  maxChars: string;
  options: string[];
  min: string;
  max: string;
  unit: string;
  scaleFrom: number;
  scaleTo: number;
  startLabel: string;
  endLabel: string;
  /** Yes / No fields only. */
  followUp: FollowUp | null;
}

export interface FormSection {
  id: string;
  name: string;
  fields: FormField[];
}

/** A form is an ordered list of loose fields and sections. */
export type FormItem =
  { kind: "field"; field: FormField } | { kind: "section"; section: FormSection };

export interface FormSettings {
  completion: "optional" | "after" | "blocks";
  afterDays: number;
  opens: "before" | "on" | "duration";
  openDays: number;
  overdue: boolean;
  overdueDays: number;
}

export interface FormVersion {
  number: number;
  /** ISO yyyy-MM-dd. */
  start: string;
  /** ISO yyyy-MM-dd, or empty for no end date. */
  end: string;
  submissions: number;
  items: FormItem[];
  /** End date the previous version had before this one replaced it. */
  previousEnd?: string;
}

export interface FormTemplate {
  id: string;
  name: string;
  systemType: string;
  maintenanceType: string;
  systemModel: string;
  assignedJobs: number;
  settings: FormSettings;
  /** Oldest first. */
  versions: FormVersion[];
}
