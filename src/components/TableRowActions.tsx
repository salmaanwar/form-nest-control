import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EditAction, DeleteAction, ToggleActive } from "@/lib/icons";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

/** Active / Inactive status badge: Active = Success, Inactive = Neutral. */
export function StatusPill({
  isActive,
  label,
  className,
}: {
  isActive: boolean;
  label?: string;
  className?: string;
}) {
  return (
    <Badge variant={isActive ? "success" : "neutral"} className={className}>
      {label ?? (isActive ? "Active" : "Inactive")}
    </Badge>
  );
}

/**
 * Standard table row actions (DS02): circular Edit + Delete buttons that appear
 * on row hover. When the row supports deactivate/reactivate, the cell shows the
 * Active/Inactive status pill at rest and swaps to the actions on hover.
 * Place inside a `<TableCell>` of a row rendered by `TableRow` (which sets `group`).
 */
export function TableRowActions({
  onStatus,
  statusIcon,
  statusLabel = "Update status",
  onEdit,
  onDelete,
  onToggleActive,
  isActive = true,
  editLabel = "Edit",
  deleteLabel = "Delete",
  deleteDisabled,
  alwaysVisible,
  showStatus,
  statusNode,
  extraActions,
  className,
}: {
  onStatus?: () => void;
  statusIcon?: ReactNode;
  statusLabel?: string;
  onEdit?: () => void;
  onDelete?: () => void;
  onToggleActive?: () => void;
  isActive?: boolean;
  editLabel?: string;
  deleteLabel?: string;
  deleteDisabled?: boolean;
  alwaysVisible?: boolean;
  showStatus?: boolean;
  /** Custom status content shown at rest and replaced by actions on row hover. */
  statusNode?: ReactNode;
  /** Extra row-specific buttons (e.g. "Add actual") rendered between Edit and Delete. */
  extraActions?: ReactNode;
  className?: string;
}) {
  const withStatus = (showStatus ?? (!!onToggleActive || !!statusNode)) && !alwaysVisible;
  // Status columns are left-aligned like the other columns; action-only columns sit at the right end.
  const align = withStatus ? "justify-start" : "justify-end";
  const visibility = alwaysVisible
    ? ""
    : withStatus
      ? "hidden group-hover:flex group-focus-within:flex"
      : "opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100";
  return (
    <div className={cn("relative h-9 min-w-32 flex items-center", align)}>
      {withStatus && (
        <div className="flex h-7 items-center justify-center group-hover:hidden group-focus-within:hidden">
          {statusNode ?? <StatusPill isActive={isActive} />}
        </div>
      )}
      <div className={cn("flex h-9 items-center gap-1.5", align, visibility, className)}>
        {onStatus && (
          <Button
            type="button"
            aria-label={statusLabel}
            title={statusLabel}
            size="icon"
            variant="secondary"
            data-ds-size="auto"
            onClick={onStatus}
            className="h-9 w-9 shrink-0 rounded-full border border-border/60 !bg-[var(--btn-secondary-bg)] text-foreground hover:!bg-[var(--btn-secondary-bg-hover)]"
          >
            {statusIcon}
          </Button>
        )}
        {onEdit && (
          <Button
            type="button"
            aria-label={editLabel}
            size="icon"
            variant="secondary"
            data-ds-size="auto"
            onClick={onEdit}
            className="h-9 w-9 shrink-0 rounded-full border border-border/60 !bg-[var(--btn-secondary-bg)] text-foreground hover:!bg-[var(--btn-secondary-bg-hover)]"
          >
            <EditAction size={16} />
          </Button>
        )}
        {extraActions}
        {onToggleActive && (
          <Button
            type="button"
            aria-label={isActive ? "Deactivate" : "Activate"}
            title={isActive ? "Deactivate" : "Activate"}
            size="icon"
            variant="secondary"
            data-ds-size="auto"
            onClick={onToggleActive}
            className={cn(
              "h-9 w-9 shrink-0 rounded-full border border-border/60 !bg-[var(--btn-secondary-bg)] hover:!bg-[var(--btn-secondary-bg-hover)]",
              isActive ? "text-rag-green" : "text-muted-foreground",
            )}
          >
            <ToggleActive className={cn("h-5 w-5", !isActive && "-scale-x-100")} />
          </Button>
        )}
        {onDelete && (
          <Button
            type="button"
            aria-label={deleteLabel}
            size="icon"
            variant="secondary"
            data-ds-size="auto"
            disabled={deleteDisabled}
            onClick={onDelete}
            className="h-9 w-9 shrink-0 rounded-full border border-border/60 !bg-[var(--btn-secondary-bg)] text-rag-red hover:!bg-[var(--btn-secondary-bg-hover)]"
          >
            <DeleteAction size={16} />
          </Button>
        )}
      </div>
    </div>
  );
}

export default TableRowActions;
