"use client";

import { useState } from "react";
import { Mail, MessageSquare, ChevronRight, Moon, X } from "lucide-react";
import { Template, TemplateChannel } from "@/types/template";
import { ActionConfig, Campaign } from "@/types/campaign";
import { Button } from "@/components/branding/Button";
import { TimeSelect } from "@/components/common/TimeSelect";
import { TemplateDrawer } from "./TemplateDrawer";
import { useSendingSettingsQuery } from "@/store/server/sending-settings.queries";
import { useTemplateQuery } from "@/store/server/template.queries";
import {
  StepTimezone,
  findStepTimezone,
  waitsForMorning,
} from "@/lib/campaign-time";
import { useDefaultTimezone } from "@/lib/hooks/use-default-timezone";
import { cn } from "@/lib/utils";
import { formatClock } from "@/lib/utils/clock";
import { describeTimezone } from "@/lib/utils/time-zone";

interface ActionStepFormProps {
  campaign: Campaign;
  /** Opens the settings of the campaign, with its time zone. */
  onEditCampaign: () => void;
  initialTemplateId?: string;
  initialConfig?: ActionConfig;
  allowedChannels: TemplateChannel[];
  isLoading: boolean;
  onSave: (templateId: string, config: ActionConfig) => void;
  onCancel: () => void;
  saveLabel?: string;
}

export function ActionStepForm({
  campaign,
  onEditCampaign,
  initialTemplateId,
  initialConfig,
  allowedChannels,
  isLoading,
  onSave,
  onCancel,
  saveLabel = "Save Step",
}: ActionStepFormProps) {
  const [templateId, setTemplateId] = useState(initialTemplateId ?? "");
  const [sendAt, setSendAt] = useState(initialConfig?.sendAt ?? "");
  const [followsCampaign, setFollowsCampaign] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const defaultTimezone = useDefaultTimezone();
  const { data: settings } = useSendingSettingsQuery();
  // The first step of a campaign without a time zone brings one, and the campaign takes it.
  const firstTimezone =
    initialConfig || campaign.timezone ? undefined : defaultTimezone;
  const timezone = findStepTimezone(
    campaign,
    followsCampaign ? undefined : (initialConfig?.timezone ?? firstTimezone),
  );

  const { data: selectedTemplate } = useTemplateQuery(templateId);

  const handleSave = () => {
    if (!templateId) return;
    const config: ActionConfig = {};
    if (sendAt) config.sendAt = sendAt;
    if (timezone.source !== "none") config.timezone = timezone.timezone;
    onSave(templateId, config);
  };

  const handleTemplateSelect = (template: Template) => {
    setTemplateId(template.id);
  };

  const isEmailTemplate =
    selectedTemplate?.templateChannel === TemplateChannel.EMAIL;

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
          Template <span className="text-rose-500">*</span>
        </label>

        {selectedTemplate ? (
          <div
            className={cn(
              "flex items-center gap-2 p-3 rounded-xl border transition-all",
              isEmailTemplate
                ? "border-blue-100 bg-blue-50/30"
                : "border-purple-100 bg-purple-50/30",
            )}
          >
            <span
              className={cn(
                "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider shrink-0",
                isEmailTemplate
                  ? "bg-blue-100 text-blue-700"
                  : "bg-purple-100 text-purple-700",
              )}
            >
              {isEmailTemplate ? (
                <Mail className="w-2.5 h-2.5" />
              ) : (
                <MessageSquare className="w-2.5 h-2.5" />
              )}
              {selectedTemplate.templateChannel}
            </span>
            <span className="text-sm font-bold text-slate-900 flex-1 truncate">
              {selectedTemplate.name}
            </span>
            <button
              type="button"
              onClick={() => setTemplateId("")}
              className={cn(
                "p-1 rounded-md transition-all",
                isEmailTemplate
                  ? "text-blue-400 hover:text-blue-700 hover:bg-blue-100"
                  : "text-purple-400 hover:text-purple-700 hover:bg-purple-100",
              )}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            className="flex items-center justify-between w-full h-12 px-4 rounded-xl border border-dashed border-slate-300 bg-white text-sm font-semibold text-slate-500 hover:border-primary/50 hover:text-primary hover:bg-primary/5 transition-all"
          >
            Select a template
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {selectedTemplate && (
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            className={cn(
              "text-xs font-bold hover:underline inline-flex items-center gap-1",
              isEmailTemplate ? "text-blue-600" : "text-purple-600",
            )}
          >
            Change template
          </button>
        )}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="step-send-time"
          className="text-xs font-semibold text-slate-600 uppercase tracking-wider"
        >
          Send Time
        </label>
        <TimeSelect
          id="step-send-time"
          isOptional
          value={sendAt}
          onChange={setSendAt}
          aria-describedby="step-send-time-help"
        />
        <div
          id="step-send-time-help"
          className="space-y-1.5 text-xs font-medium text-slate-500"
        >
          {sendAt ? (
            <TimezoneHint
              campaign={campaign}
              timezone={timezone}
              onEditCampaign={onEditCampaign}
              onFollowCampaign={() => setFollowsCampaign(true)}
            />
          ) : (
            <p>Goes out as soon as a lead reaches this step.</p>
          )}
          {settings && waitsForMorning(sendAt, timezone, settings) && (
            <p className="flex items-start gap-1.5 text-indigo-800">
              <Moon className="mt-px w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              This is in your quiet hours, so the message goes out within an
              hour after {formatClock(settings.quietHoursEnd)}.
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onCancel}
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button
          size="sm"
          onClick={handleSave}
          disabled={!templateId || isLoading}
          isLoading={isLoading}
          className={cn(
            "transition-all",
            !isEmailTemplate &&
              "bg-purple-600 hover:bg-purple-700 shadow-purple-200",
          )}
        >
          {saveLabel}
        </Button>
      </div>

      <TemplateDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onSelect={handleTemplateSelect}
        selectedTemplateId={templateId}
        allowedChannels={allowedChannels}
      />
    </div>
  );
}

interface TimezoneHintProps {
  campaign: Campaign;
  timezone: StepTimezone;
  onEditCampaign: () => void;
  onFollowCampaign: () => void;
}

/** Says where the send time counts, and how to change that. */
function TimezoneHint({
  campaign,
  timezone: { timezone, source },
  onEditCampaign,
  onFollowCampaign,
}: TimezoneHintProps) {
  const name = describeTimezone(timezone);
  if (source === "step" && campaign.timezone) {
    return (
      <p>
        In {name}, only for this step.{" "}
        <HintButton onClick={onFollowCampaign}>
          Use {describeTimezone(campaign.timezone)}, like the campaign
        </HintButton>
      </p>
    );
  }
  return (
    <p>
      {source === "campaign"
        ? `In ${name}, as set for this campaign. `
        : `In ${name}. This campaign has no time zone yet. `}
      <HintButton onClick={onEditCampaign}>
        {source === "campaign" ? "Change time zone" : "Choose a time zone"}
      </HintButton>
    </p>
  );
}

function HintButton(props: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      className="font-bold text-slate-700 underline underline-offset-2 hover:text-slate-900 cursor-pointer"
      {...props}
    />
  );
}
