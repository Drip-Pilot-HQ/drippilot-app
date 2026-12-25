"use client";

import { useState } from "react";
import { toast } from "sonner";
import { TimezoneSelect } from "@/components/common/TimezoneSelect";
import { useUpdateWorkspaceSettingsMutation } from "@/store/server/workspace-settings.queries";
import type { WorkspaceSettings } from "@/types/workspace-settings";
import { SettingsSection } from "./SettingsSection";

export function TimezoneSection({ settings }: { settings: WorkspaceSettings }) {
  const updateMutation = useUpdateWorkspaceSettingsMutation();
  const [chosen, setChosen] = useState<string>();
  const timezone = chosen ?? settings.timezone;

  return (
    <SettingsSection
      id="workspace-timezone"
      title="Time zone"
      description="For everything that has no time zone of its own. A campaign with its own time zone keeps it."
      save={{
        label: "Save time zone",
        canSave: settings.timezoneIsDefault || timezone !== settings.timezone,
        isSaving: updateMutation.isPending,
        onSave: async () => {
          await updateMutation.mutateAsync({ timezone });
          setChosen(undefined);
          toast.success("Time zone saved");
        },
      }}
    >
      <div className="space-y-1.5">
        <TimezoneSelect
          value={timezone}
          onChange={setChosen}
          aria-labelledby="workspace-timezone-title"
          aria-describedby="workspace-timezone-description workspace-timezone-note"
        />
        <p
          id="workspace-timezone-note"
          className="text-sm font-medium text-amber-800 empty:hidden"
        >
          {settings.timezoneIsDefault &&
            "Nobody has saved a time zone yet. Check this one and save it."}
        </p>
      </div>
    </SettingsSection>
  );
}
