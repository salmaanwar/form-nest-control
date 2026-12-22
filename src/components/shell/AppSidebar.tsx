import { Link, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowDownSmall, NavForms, NavJobs } from "@/lib/icons";
import { cn } from "@/lib/utils";
import sansLogo from "@/assets/sans-logo.png";
import syntroLogo from "@/assets/syntro-logo.png";

/** Only what the forms need: the other MEM items are not part of this project. */
const FORMS_ITEMS = [
  { label: "Form Templates", to: "/form-templates" },
  { label: "Submitted Forms", to: "/submitted-forms" },
  { label: "Forms Overview", to: "/forms-overview" },
] as const;

/** Syntro sidebar, same as MEM staging: logo, tagline, Forms Management group, SANS logo. */
export function AppSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const [open, setOpen] = useState(true);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const onJobs = pathname.startsWith("/all-jobs");

  return (
    <div className="ds02-sidebar relative flex h-full w-[270px] flex-col overflow-hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      <div className="relative flex h-[100px] shrink-0 items-center justify-center">
        <span className="syntro-corner syntro-corner--top" aria-hidden />
        <img
          src={syntroLogo}
          alt="Nera Syntro"
          className="syntro-logo syntro-logo-glow relative h-[76px] w-[186px] object-contain"
        />
      </div>
      <p className="border-y border-brand-tagline-border py-1.5 text-center text-[11px] font-bold">
        <span className="syntro-tagline">Enabling innovation in aviation</span>
      </p>
      <nav aria-label="Main" className="flex-1 overflow-y-auto px-4 pt-4">
        <Link
          to="/all-jobs"
          {...(onNavigate ? { onClick: onNavigate } : {})}
          aria-current={onJobs ? "page" : undefined}
          className={cn(
            "mb-1 flex h-[42px] w-full items-center gap-2.5 rounded-[10px] px-2 text-[13px] font-medium",
            onJobs && "bg-sidebar-active text-sidebar-active-fg",
          )}
        >
          <NavJobs size={20} /> All Jobs
        </Link>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="forms-nav"
          onClick={() => setOpen(!open)}
          className="flex h-[42px] w-full items-center gap-2.5 rounded-[10px] bg-sidebar-active px-2 text-left text-[13px] font-medium text-sidebar-active-fg"
        >
          <NavForms size={20} />
          <span className="flex-1">Forms Management</span>
          <ArrowDownSmall size={16} className={cn("transition-transform", open && "rotate-180")} />
        </button>
        <ul id="forms-nav" hidden={!open} className="mt-1 space-y-0.5 pl-3">
          {FORMS_ITEMS.map(({ label, to }) => {
            const active = pathname === to || pathname.startsWith(`${to}/`);
            return (
              <li key={to}>
                <Link
                  to={to}
                  {...(onNavigate ? { onClick: onNavigate } : {})}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "syntro-subnav flex h-9 items-center gap-6 rounded-[10px] pl-3 pr-2",
                    active && "syntro-subnav-active",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "size-1.5 rounded-full border border-current",
                      active && "bg-current",
                    )}
                  />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="relative flex h-[104px] shrink-0 items-center justify-center">
        <span className="syntro-corner syntro-corner--bottom" aria-hidden />
        <img src={sansLogo} alt="SANS" className="sans-logo relative h-auto w-[120px]" />
      </div>
    </div>
  );
}
