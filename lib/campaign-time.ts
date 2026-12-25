import type { Campaign } from "@/types/campaign";
import { isSameTimezone } from "./utils/time-zone";

/** "step": the step has another one than its campaign. "none": the send time follows the workspace. */
export type StepTimezone =
  | { source: "campaign" | "step"; timezone: string }
  | { source: "none" };

export function findStepTimezone(
  campaign: Campaign,
  ownTimezone: string | undefined,
): StepTimezone {
  const { timezone } = campaign;
  if (ownTimezone && !(timezone && isSameTimezone(ownTimezone, timezone))) {
    return { timezone: ownTimezone, source: "step" };
  }
  return timezone ? { timezone, source: "campaign" } : { source: "none" };
}
