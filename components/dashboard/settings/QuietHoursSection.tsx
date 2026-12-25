"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/common/Switch";
import { TimeSelect } from "@/components/common/TimeSelect";
import { formatClock, minutesBetween } from "@/lib/utils/clock";
import { useUpdateWorkspaceSettingsMutation } from "@/store/server/workspace-settings.queries";
import type {
  UpdateWorkspaceSettingsDto,
  WorkspaceSettings,
} from "@/types/workspace-settings";
import { QuietHoursLanes } from "./QuietHoursLanes";
import { SettingsSection } from "./SettingsSection";

/** The API refuses less. */
const MIN_OPEN_MINUTES = 4 * 60;

export function QuietHoursSection({
  settings,
}: {
  settings: WorkspaceSettings;
}) {
  const updateMutation = useUpdateWorkspaceSettingsMutation();
  const [changes, setChanges] = useState<UpdateWorkspaceSettingsDto>({});
  const {
    quietHoursStart: start,
    quietHoursEnd: end,
    quietHoursForCampaigns: forCampaigns,
  } = { ...settings, ...changes };

  const change = (part: UpdateWorkspaceSettingsDto) =>
    setChanges((previous) => ({ ...previous, ...part }));

  const hasNewHours =
    start !== settings.quietHoursStart || end !== settings.quietHoursEnd;
  const isChanged =
    hasNewHours || forCampaigns !== settings.quietHoursForCampaigns;
  const isTooLong =
    hasNewHours && minutesBetween(end, start) < MIN_OPEN_MINUTES;

  return (
    <SettingsSection
      id="quiet-hours"
      title="Quiet hours"
      description="When messages wait for the morning. Each campaign counts these hours in its own time zone."
      save={{
        label: "Save quiet hours",
        canSave: isChanged && !isTooLong,
        isSaving: updateMutation.isPending,
        onSave: async () => {
          await updateMutation.mutateAsync(changes);
          setChanges({});
          toast.success("Quiet hours saved");
        },
      }}
    >
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="quiet-hours-start"
            className="text-sm font-semibold text-slate-700"
          >
            Quiet from
          </label>
          <TimeSelect
            id="quiet-hours-start"
            value={start}
            onChange={(quietHoursStart) => change({ quietHoursStart })}
            aria-invalid={isTooLong}
            aria-describedby="quiet-hours-error"
          />
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="quiet-hours-end"
            className="text-sm font-semibold text-slate-700"
          >
            Quiet until
          </label>
          <TimeSelect
            id="quiet-hours-end"
            value={end}
            onChange={(quietHoursEnd) => change({ quietHoursEnd })}
            aria-invalid={isTooLong}
            aria-describedby="quiet-hours-error"
          />
        </div>
      </div>
      <p
        id="quiet-hours-error"
        role="alert"
        className="text-sm font-medium text-red-600 empty:hidden"
      >
        {isTooLong &&
          "Leave at least 4 hours a day for sending. Choose a later start or an earlier end."}
      </p>

      <QuietHoursLanes
        start={start}
        end={end}
        forCampaigns={forCampaigns}
        timezone={settings.timezone}
      />

      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
        <Row
          title="Campaign messages"
          text={
            forCampaigns
              ? `SMS and emails planned for the quiet hours go out within an hour after ${formatClock(end)}. This also counts for running campaigns.`
              : "SMS and emails go out at their planned time, also at night."
          }
        >
          <Switch
            checked={forCampaigns}
            onChange={(quietHoursForCampaigns) =>
              change({ quietHoursForCampaigns })
            }
            aria-labelledby="campaign-messages-title"
            aria-describedby="campaign-messages-text"
          />
        </Row>
        <Row
          title="AI replies"
          text={`A lead who writes in the quiet hours gets an answer within two hours after ${formatClock(end)}.`}
        >
          <span className="whitespace-nowrap text-sm font-semibold text-slate-500">
            Always on
          </span>
        </Row>
      </div>
    </SettingsSection>
  );
}

interface RowProps {
  title: string;
  text: string;
  children: React.ReactNode;
}

function Row({ title, text, children }: RowProps) {
  const id = title.toLowerCase().replaceAll(" ", "-");
  return (
    <div className="flex items-center justify-between gap-5 p-4">
      <div>
        <p id={`${id}-title`} className="text-sm font-bold text-slate-900">
          {title}
        </p>
        <p
          id={`${id}-text`}
          className="mt-0.5 text-sm font-medium text-slate-500 text-pretty"
        >
          {text}
        </p>
      </div>
      {children}
    </div>
  );
}
