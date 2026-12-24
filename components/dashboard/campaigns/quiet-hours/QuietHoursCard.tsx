"use client";

import { useState } from "react";
import { Moon } from "lucide-react";
import { Button } from "@/components/branding/Button";
import { useWorkspaceRole } from "@/lib/hooks/use-workspace-role";
import { formatClock } from "@/lib/utils/clock";
import { useSendingSettingsQuery } from "@/store/server/sending-settings.queries";
import type { SendingSettings } from "@/types/sending-settings";
import { QuietHoursDialog } from "./QuietHoursDialog";
import { QuietHoursLanes } from "./QuietHoursLanes";

/** Says on the campaigns page when messages wait. Owners and admins can change it. */
export function QuietHoursCard() {
  const { isOwnerOrAdmin } = useWorkspaceRole();
  const { data: settings, isPending } = useSendingSettingsQuery();
  const [isEditing, setIsEditing] = useState(false);

  if (isPending) {
    return (
      <div className="h-24 rounded-2xl border border-slate-100 bg-white animate-pulse" />
    );
  }
  if (!settings) return null;

  const { quietHoursStart: start, quietHoursEnd: end } = settings;
  const hasQuietHours = start !== end;

  return (
    <section
      aria-labelledby="quiet-hours-title"
      className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:gap-6 sm:px-5"
    >
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-950 text-amber-200">
          <Moon className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h2
            id="quiet-hours-title"
            className="text-[15px] font-black text-slate-900 tabular-nums"
          >
            {hasQuietHours
              ? `Quiet hours, ${formatClock(start)} to ${formatClock(end)}`
              : "No quiet hours"}
          </h2>
          <p className="text-sm font-medium text-slate-500 text-pretty">
            {describe(settings)}
          </p>
        </div>
      </div>

      {hasQuietHours && (
        <QuietHoursLanes
          start={start}
          end={end}
          forCampaigns={settings.quietHoursForCampaigns}
          timezone={settings.timezone}
          className="hidden w-88 shrink-0 lg:flex"
        />
      )}

      {isOwnerOrAdmin && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsEditing(true)}
          className="h-10 shrink-0 rounded-xl px-4 font-bold"
        >
          Edit quiet hours
        </Button>
      )}

      {isEditing && (
        <QuietHoursDialog
          settings={settings}
          onClose={() => setIsEditing(false)}
        />
      )}
    </section>
  );
}

function describe({
  quietHoursStart: start,
  quietHoursEnd: end,
  quietHoursForCampaigns,
}: SendingSettings): string {
  if (start === end)
    return "Campaign messages and AI replies go out at any time.";
  return quietHoursForCampaigns
    ? `Campaign messages and AI replies wait until ${formatClock(end)}.`
    : `AI replies wait until ${formatClock(end)}. Campaign messages go out at any time.`;
}
