import type { Campaign } from "@/types/campaign";
import type { SendingSettings } from "@/types/sending-settings";
import { isBetween } from "./utils/clock";
import { isSameTimezone } from "./utils/time-zone";

export interface StepTimezone {
  timezone: string;
  /** "step": the step has another one than its campaign. "none": nobody chose one, so its send time is UTC. */
  source: "campaign" | "step" | "none";
}

export function findStepTimezone(
  campaign: Campaign,
  ownTimezone: string | undefined,
): StepTimezone {
  const { timezone } = campaign;
  if (ownTimezone && !(timezone && isSameTimezone(ownTimezone, timezone))) {
    return { timezone: ownTimezone, source: "step" };
  }
  return timezone
    ? { timezone, source: "campaign" }
    : { timezone: "UTC", source: "none" };
}

/** True: a message with this send time waits for the end of the quiet hours. */
export function waitsForMorning(
  sendAt: string | undefined,
  { source }: StepTimezone,
  settings: SendingSettings | undefined,
): boolean {
  if (!sendAt || source === "none" || !settings?.quietHoursForCampaigns) {
    return false;
  }
  return isBetween(sendAt, settings.quietHoursStart, settings.quietHoursEnd);
}
