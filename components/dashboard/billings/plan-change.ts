import {
  PLAN_CONFIGS,
  getPlanPrice,
  type BillingInterval,
  type PlanId,
} from "@/config/billing.config";
import type { SubscriptionStatus } from "@/types/billings";

export interface PlanChangeTarget {
  planId: PlanId;
  interval: BillingInterval;
  direction: "upgrade" | "downgrade";
}

export function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** "Pro (yearly)" */
export function planLabel(
  planId: PlanId,
  interval: BillingInterval | null,
): string {
  const name = PLAN_CONFIGS[planId]?.displayName ?? planId;
  return interval ? `${name} (${interval})` : name;
}

function priceText({ planId, interval }: PlanChangeTarget): string {
  const price = `$${getPlanPrice(planId, interval)}/mo`;
  return interval === "yearly" ? `${price}, billed for a year at once` : price;
}

/** What happens, and when, before the customer confirms. */
export function describeChange(
  target: PlanChangeTarget,
  subscription: SubscriptionStatus,
): string {
  const next = planLabel(target.planId, target.interval);
  const current = planLabel(subscription.planId, subscription.billingInterval);

  if (target.direction === "upgrade") {
    const replaced = subscription.scheduledChange
      ? ` It replaces your change to ${planLabel(subscription.scheduledChange.planId, subscription.scheduledChange.billingInterval)}.`
      : "";
    return `${next} starts right away for ${priceText(target)}. Drip Pilot charges your card for the difference now, or nothing yet if you are in your free trial.${replaced}`;
  }

  const start = subscription.currentPeriodEnd
    ? `on ${formatDate(subscription.currentPeriodEnd)}, when your current period ends`
    : "when your current period ends";
  return `${next} starts ${start}, for ${priceText(target)}. Until then you keep ${current} and pay nothing extra. Credits you have left stay yours, and you can take this change back before that date.`;
}
