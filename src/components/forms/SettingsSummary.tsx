import { completionText, opensText } from "@/lib/forms/fields";
import type { FormSettings } from "@/lib/forms/types";
import { HelpCircle } from "@/lib/icons";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { ReactNode } from "react";

export function SettingsSummary({
  settings,
  action,
}: {
  settings: FormSettings;
  action?: ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-1 text-sm font-medium">
          Form settings
          <Tooltip>
            <TooltipTrigger asChild>
              <button type="button" aria-label="About form settings">
                <HelpCircle size={16} />
              </button>
            </TooltipTrigger>
            <TooltipContent className="max-w-56 text-xs">
              When the form opens, and whether the PM can be completed without it.
            </TooltipContent>
          </Tooltip>
        </h2>
        {action}
      </div>
      <dl className="mt-4 space-y-4 text-sm">
        <div>
          <dt className="text-xs text-subtitle">Completion rule</dt>
          <dd className="font-medium">{completionText(settings)}</dd>
        </div>
        <div>
          <dt className="text-xs text-subtitle">Form opens</dt>
          <dd className="font-medium">{opensText(settings)}</dd>
        </div>
      </dl>
    </div>
  );
}
