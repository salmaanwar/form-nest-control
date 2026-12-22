import type { Answers } from "@/lib/forms/answers";

/** One form of a PM job. Its name and questions come from the form template. */
export interface JobForm {
  formId: string;
  version: number;
  /** yyyy-MM-ddTHH:mm, or empty while the form isn't submitted. */
  submittedAt: string;
  answers: Answers;
}

export interface Job {
  pm: string;
  location: string;
  category: string;
  systemType: string;
  systemModel: string;
  assetId: string;
  description: string;
  /** Maintenance type as MEM shows it on the job. */
  type: string;
  /** yyyy-MM-ddTHH:mm */
  start: string;
  end: string;
  completed: boolean;
  forms: JobForm[];
}
