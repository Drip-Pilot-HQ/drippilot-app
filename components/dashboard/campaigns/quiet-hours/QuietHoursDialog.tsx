"use client";

import { useState } from "react";
import { Moon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/branding/Button";
import { Modal } from "@/components/branding/Modal";
import { Switch } from "@/components/common/Switch";
import { TimeSelect } from "@/components/common/TimeSelect";
import { TimezoneSelect } from "@/components/common/TimezoneSelect";
import { formatClock, minutesBetween } from "@/lib/utils/clock";
import { useUpdateSendingSettingsMutation } from "@/store/server/sending-settings.queries";
import type {
  SendingSettings,
  UpdateSendingSettingsDto,
} from "@/types/sending-settings";
import { QuietHoursLanes } from "./QuietHoursLanes";

const FORM_ID = "quiet-hours-form";
/** The API refuses less. */
const MIN_OPEN_MINUTES = 4 * 60;

interface QuietHoursDialogProps {
  settings: SendingSettings;
  onClose: () => void;
}

export function QuietHoursDialog({ settings, onClose }: QuietHoursDialogProps) {
  const updateMutation = useUpdateSendingSettingsMutation();
  const [changes, setChanges] = useState<UpdateSendingSettingsDto>({});
  const {
    quietHoursStart: start,
    quietHoursEnd: end,
    quietHoursForCampaigns: forCampaigns,
    timezone,
  } = { ...settings, ...changes };

  const change = (part: UpdateSendingSettingsDto) =>
    setChanges((previous) => ({ ...previous, ...part }));

  const isTooLong = minutesBetween(end, start) < MIN_OPEN_MINUTES;
  const hasNewHours =
    start !== settings.quietHoursStart || end !== settings.quietHoursEnd;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isTooLong && hasNewHours) {
      document.getElementById("quiet-hours-start")?.focus();
      return;
    }
    try {
      if (Object.keys(changes).length > 0) {
        await updateMutation.mutateAsync(changes);
        toast.success("Quiet hours saved");
      }
      onClose();
    } catch {
      // The API client shows the reason.
    }
  };

  return (
    <Modal
      title="Quiet hours"
      description="Choose when your messages wait"
      icon={Moon}
      onClose={onClose}
      footer={
        <>
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1 rounded-xl h-12 text-sm"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form={FORM_ID}
            isLoading={updateMutation.isPending}
            className="flex-2 rounded-xl h-12 text-sm"
          >
            {updateMutation.isPending ? "Saving…" : "Save quiet hours"}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="space-y-7">
        <div className="space-y-5">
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
            timezone={timezone}
          />
        </div>

        <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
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

        <div className="space-y-1.5">
          <span
            id="workspace-timezone"
            className="block text-sm font-semibold text-slate-700"
          >
            Workspace time zone
          </span>
          <TimezoneSelect
            value={timezone}
            onChange={(next) => change({ timezone: next })}
            aria-labelledby="workspace-timezone"
            aria-describedby="workspace-timezone-help"
          />
          <p
            id="workspace-timezone-help"
            className="text-sm font-medium text-slate-500 text-pretty"
          >
            Each campaign keeps the quiet hours in its own time zone. New
            campaigns start with this one.
          </p>
        </div>
      </form>
    </Modal>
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
