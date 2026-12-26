"use client";

import { useState } from "react";
import { Rocket, Mail, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { CreateCampaignDto, Campaign } from "@/types/campaign";
import {
  useCampaignStepsQuery,
  useCreateCampaignMutation,
  useUpdateCampaignMutation,
} from "@/store/server/campaign.queries";
import {
  useEmailAliasesQuery,
  usePhoneNumbersQuery,
} from "@/store/server/assets.queries";
import { cn } from "@/lib/utils";
import { Button } from "@/components/branding/Button";
import { Modal } from "@/components/branding/Modal";
import { CustomSelect } from "@/components/common/CustomSelect";
import { TimezoneSelect } from "@/components/common/TimezoneSelect";
import { useDefaultTimezone } from "@/lib/hooks/use-default-timezone";
import { formatNumber } from "@/lib/utils/format-number";
import { describeTimezone } from "@/lib/utils/time-zone";

const FORM_ID = "campaign-form";

/** Render it only while it is open. */
interface CreateCampaignDialogProps {
  onClose: () => void;
  editCampaign?: Campaign | null;
}

export function CreateCampaignDialog({
  onClose,
  editCampaign,
}: CreateCampaignDialogProps) {
  const [formData, setFormData] = useState<CreateCampaignDto>(() => {
    if (editCampaign) {
      return {
        name: editCampaign.name,
        description: editCampaign.description || "",
        emailBased: editCampaign.emailBased,
        smsBased: editCampaign.smsBased,
        emailAliasId: editCampaign.emailAliasId ?? undefined,
        phoneAliasId: editCampaign.phoneAliasId ?? undefined,
        timezone: editCampaign.timezone ?? undefined,
      };
    }
    return { name: "", description: "", emailBased: true, smsBased: false };
  });

  const createMutation = useCreateCampaignMutation();
  const updateMutation = useUpdateCampaignMutation();
  const { data: emailAliases, isLoading: isLoadingEmailAliases } =
    useEmailAliasesQuery();
  const { data: phoneNumbers, isLoading: isLoadingPhoneNumbers } =
    usePhoneNumbersQuery();

  const defaultTimezone = useDefaultTimezone();
  const timezone =
    formData.timezone ?? (editCampaign ? undefined : defaultTimezone);

  const isMutating = createMutation.isPending || updateMutation.isPending;

  const isFormValid =
    formData.name.trim().length > 0 &&
    (formData.emailBased === true || formData.smsBased === true) &&
    (!!editCampaign || !!timezone);

  const toggleEmail = () => {
    const next = !formData.emailBased;
    setFormData((prev) => ({
      ...prev,
      emailBased: next,
      emailAliasId: next ? prev.emailAliasId : undefined,
    }));
  };

  const toggleSms = () => {
    const next = !formData.smsBased;
    setFormData((prev) => ({
      ...prev,
      smsBased: next,
      phoneAliasId: next ? prev.phoneAliasId : undefined,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Campaign name is required");
      return;
    }

    if (!formData.emailBased && !formData.smsBased) {
      toast.error("Select at least one channel — Email or SMS");
      return;
    }

    try {
      if (editCampaign) {
        await updateMutation.mutateAsync({
          id: editCampaign.id,
          dto: {
            name: formData.name,
            description: formData.description,
            emailBased: formData.emailBased,
            smsBased: formData.smsBased,
            emailAliasId: formData.emailAliasId,
            phoneAliasId: formData.phoneAliasId,
            timezone,
          },
        });
      } else {
        await createMutation.mutateAsync({ ...formData, timezone });
      }
      onClose();
    } catch {
      // API-level errors are handled globally
    }
  };

  return (
    <Modal
      title={editCampaign ? "Edit Campaign" : "Launch Campaign"}
      description="Define your target and messaging channel"
      icon={Rocket}
      onClose={onClose}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="flex-1 rounded-xl h-12 text-sm"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form={FORM_ID}
            disabled={isMutating || !isFormValid}
            isLoading={isMutating}
            className="flex-2 rounded-xl h-12 text-sm"
          >
            {!isMutating && (
              <div className="flex items-center gap-2">
                {editCampaign ? "Update campaign" : "Create campaign"}
              </div>
            )}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <label
            htmlFor="campaign-title"
            className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1"
          >
            Campaign Title
          </label>
          <input
            id="campaign-title"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Summer Outreach 2024"
            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-bold text-slate-900 text-sm"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="campaign-objectives"
            className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1"
          >
            Objectives
          </label>
          <textarea
            id="campaign-objectives"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            placeholder="What are you trying to achieve?"
            rows={2}
            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium text-slate-600 text-sm resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={toggleEmail}
            className={cn(
              "flex flex-col items-center gap-2.5 p-4 rounded-2xl border transition-all",
              formData.emailBased
                ? "bg-primary/5 border-primary shadow-sm"
                : "bg-white border-slate-100 grayscale opacity-60 hover:grayscale-0 hover:opacity-100",
            )}
          >
            <div
              className={cn(
                "w-9 h-9 rounded-xl flex items-center justify-center transition-colors",
                formData.emailBased
                  ? "bg-primary text-white"
                  : "bg-slate-100 text-slate-400",
              )}
            >
              <Mail className="w-4 h-4" />
            </div>
            <div className="text-center">
              <p className="text-[13px] font-black text-slate-900 uppercase">
                Email
              </p>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">
                Channel
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={toggleSms}
            className={cn(
              "flex flex-col items-center gap-2.5 p-4 rounded-2xl border transition-all",
              formData.smsBased
                ? "bg-secondary/5 border-secondary shadow-sm"
                : "bg-white border-slate-100 grayscale opacity-60 hover:grayscale-0 hover:opacity-100",
            )}
          >
            <div
              className={cn(
                "w-9 h-9 rounded-xl flex items-center justify-center transition-colors",
                formData.smsBased
                  ? "bg-secondary text-white"
                  : "bg-slate-100 text-slate-400",
              )}
            >
              <MessageSquare className="w-4 h-4" />
            </div>
            <div className="text-center">
              <p className="text-[13px] font-black text-slate-900 uppercase">
                SMS
              </p>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">
                Channel
              </p>
            </div>
          </button>
        </div>

        {formData.emailBased && (
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
              Email Sender Asset
            </label>
            <CustomSelect
              value={formData.emailAliasId || ""}
              onChange={(val) =>
                setFormData({ ...formData, emailAliasId: val })
              }
              placeholder="Select an Email Asset"
              options={
                emailAliases?.map((alias) => ({
                  value: alias.id,
                  label: alias.emailAlias,
                })) || []
              }
              disabled={isLoadingEmailAliases}
            />
            <SenderHelp
              isChosen={!!formData.emailAliasId}
              hasNone={emailAliases?.length === 0}
              sender="sender address"
            />
          </div>
        )}

        {formData.smsBased && (
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
              SMS Sender Asset
            </label>
            <CustomSelect
              value={formData.phoneAliasId || ""}
              onChange={(val) =>
                setFormData({ ...formData, phoneAliasId: val })
              }
              placeholder="Select a Phone Number"
              options={
                phoneNumbers?.map((phone) => ({
                  value: phone.id,
                  label: formatNumber(phone.phoneNumber) || "",
                })) || []
              }
              disabled={isLoadingPhoneNumbers}
            />
            <SenderHelp
              isChosen={!!formData.phoneAliasId}
              hasNone={phoneNumbers?.length === 0}
              sender="phone number"
            />
          </div>
        )}

        <div className="space-y-2">
          <span
            id="campaign-timezone"
            className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1"
          >
            Time zone{" "}
            {!editCampaign && (
              <span className="text-rose-600" aria-hidden="true">
                *
              </span>
            )}
          </span>
          <TimezoneSelect
            value={timezone || null}
            onChange={(next) => setFormData({ ...formData, timezone: next })}
            placeholder="Not set"
            aria-labelledby="campaign-timezone"
            aria-describedby="campaign-timezone-help"
          />
          <p
            id="campaign-timezone-help"
            className="px-1 text-xs font-medium text-slate-500 text-pretty"
          >
            <TimezoneHelp campaign={editCampaign} timezone={timezone} />
          </p>
        </div>
      </form>
    </Modal>
  );
}

interface SenderHelpProps {
  isChosen: boolean;
  hasNone: boolean;
  sender: string;
}

function SenderHelp({ isChosen, hasNone, sender }: SenderHelpProps) {
  if (isChosen) return null;
  return (
    <p className="px-1 text-xs font-medium text-slate-500 text-pretty">
      {hasNone
        ? `You have no ${sender} yet. You can add one under Assets later, before you start the campaign.`
        : "You can choose it later, before you start the campaign."}
    </p>
  );
}

interface TimezoneHelpProps {
  campaign?: Campaign | null;
  timezone?: string;
}

function TimezoneHelp({ campaign, timezone }: TimezoneHelpProps) {
  const hasNoTimezone = Boolean(campaign && !campaign.timezone);
  const { data: steps = [] } = useCampaignStepsQuery(
    hasNoTimezone && campaign ? campaign.id : "",
  );
  const hasStepTimezones = steps.some(
    ({ stepConfig }) =>
      stepConfig && "timezone" in stepConfig && stepConfig.timezone,
  );

  if (campaign && timezone && timezone !== campaign.timezone) {
    return `All steps keep their hours and move to ${describeTimezone(timezone)}: 9:00 AM is then 9:00 AM there.`;
  }
  if (hasNoTimezone) {
    return hasStepTimezones
      ? "The steps have different time zones. Choose one to use it for all of them."
      : "Send times follow the time zone of the workspace until you choose one.";
  }
  return "Send times and quiet hours count in this time zone.";
}
