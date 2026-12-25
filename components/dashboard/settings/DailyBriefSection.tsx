"use client";

import { toast } from "sonner";
import { Switch } from "@/components/common/Switch";
import { useUpdateWorkspaceSettingsMutation } from "@/store/server/workspace-settings.queries";
import type { WorkspaceSettings } from "@/types/workspace-settings";
import { SettingsSection } from "./SettingsSection";

export function DailyBriefSection({
  settings,
}: {
  settings: WorkspaceSettings;
}) {
  const { mutate, isPending, variables } = useUpdateWorkspaceSettingsMutation();
  const isOn =
    (isPending ? variables.dailyBrief : undefined) ?? settings.dailyBrief;

  const handleChange = (dailyBrief: boolean) => {
    if (isPending) return;
    mutate(
      { dailyBrief },
      {
        onSuccess: () =>
          toast.success(
            dailyBrief ? "Daily brief is on" : "Daily brief is off",
          ),
      },
    );
  };

  return (
    <SettingsSection
      id="daily-brief"
      title="Daily brief"
      description="An email to the owner once a day, about the leads and replies of that day."
    >
      <div className="flex items-center gap-3 md:min-h-11">
        <Switch
          checked={isOn}
          onChange={handleChange}
          aria-labelledby="daily-brief-title"
          aria-describedby="daily-brief-description"
        />
        <span className="text-sm font-semibold text-slate-700">
          {isOn ? "On" : "Off"}
        </span>
      </div>
    </SettingsSection>
  );
}
