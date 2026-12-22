import type { ReactNode } from "react";
import { PageActionsSlot } from "@/components/ds/PageActionsSlot";

/** NERA "Page Title": the page name on the left, its buttons on the right. */
export function PageTitle({ title, actions }: { title: string; actions?: ReactNode }) {
  return (
    <div className="flex min-h-[68px] flex-wrap items-center justify-between gap-2 py-4">
      <h1 className="text-xl font-semibold tracking-normal">{title}</h1>
      <div className="flex items-center gap-2">
        {actions}
        <PageActionsSlot />
      </div>
    </div>
  );
}
