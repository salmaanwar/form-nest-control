import type { ReactNode } from "react";
import { AlertTriangle, Info } from "@/lib/icons";
import { cn } from "@/lib/utils";

const TONES = {
  info: "border-badge-info-border bg-badge-info text-badge-info-fg",
  danger: "border-badge-danger-border bg-badge-danger text-badge-danger-fg",
  warning: "border-badge-pending-border bg-badge-pending text-badge-pending-fg",
} as const;

/** NERA Alerts: a message that stays on the page. */
export function Alert({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: keyof typeof TONES;
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  const Icon = tone === "warning" ? AlertTriangle : Info;
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn(
        "mb-4 flex items-center gap-4 rounded-lg border px-6 py-2.5",
        TONES[tone],
        className,
      )}
    >
      <Icon size={24} className="shrink-0" aria-hidden />
      <div className="min-w-0 text-sm">
        {title && <p className="text-base font-medium">{title}</p>}
        {children}
      </div>
    </div>
  );
}
