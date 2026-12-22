import { Link } from "@tanstack/react-router";
import { Fragment, type ReactNode } from "react";
import { PageActionsSlot } from "@/components/ds/PageActionsSlot";
import { ChevronRight } from "@/lib/icons";

export interface Crumb {
  label: string;
  /** Path of the page. Leave it out for the current page. */
  to?: string;
}

/** NERA "Page Title": the page name on the left, its buttons on the right. Breadcrumbs need 2 levels or more. */
export function PageTitle({
  title,
  actions,
  crumbs = [],
}: {
  title: ReactNode;
  actions?: ReactNode;
  crumbs?: Crumb[];
}) {
  return (
    <div className="flex min-h-[68px] flex-wrap items-center justify-between gap-2 py-4">
      <div className="min-w-0">
        {crumbs.length > 1 && (
          <nav
            aria-label="Breadcrumb"
            className="mb-1 flex flex-wrap items-center gap-1.5 text-sm text-subtitle"
          >
            {crumbs.map((c, i) => (
              <Fragment key={c.label + i}>
                {i > 0 && <ChevronRight size={14} aria-hidden />}
                {c.to ? (
                  <Link to={c.to} className="hover:text-foreground">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-primary">
                    {c.label}
                  </span>
                )}
              </Fragment>
            ))}
          </nav>
        )}
        <h1 className="text-xl font-semibold tracking-normal">{title}</h1>
      </div>
      <div className="flex items-center gap-2">
        {actions}
        <PageActionsSlot />
      </div>
    </div>
  );
}
