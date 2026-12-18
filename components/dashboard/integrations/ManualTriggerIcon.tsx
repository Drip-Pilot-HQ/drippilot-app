"use client";

import { FlaskConical } from "lucide-react";

/**
 * Marks an attempt an owner/admin triggered by hand (a manual redelivery), like the
 * manual/automatic marker in an execution list. Hover or focus shows "Manual event".
 * The tooltip opens to the side so it is not clipped by the scrolling log table.
 */
export function ManualTriggerIcon() {
  return (
    <span
      className="relative inline-flex items-center group align-middle"
      tabIndex={0}
      title="Manual event"
      aria-label="Manual event"
      data-testid="manual-trigger-icon"
    >
      <FlaskConical className="w-3.5 h-3.5 text-violet-500" />
      <span
        role="tooltip"
        className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-2 whitespace-nowrap rounded-lg bg-slate-900 px-2 py-1 text-[11px] font-medium text-white opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity duration-150 shadow-lg z-50"
      >
        Manual event
      </span>
    </span>
  );
}
