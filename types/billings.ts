import type { PlanId, BillingInterval, AddonType, AccountStatus, CreditsBundle } from '@/config/billing.config';

export interface SubscriptionStatus {
  id: string;
  workspaceId: string;
  stripeCustomerId: string;
  stripeSubscriptionId: string | null;
  stripePriceId: string | null;
  planId: PlanId;
  accountStatus: AccountStatus;
  billingInterval: BillingInterval | null;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  /** Only when another plan starts after the paid period. */
  scheduledChange?: ScheduledChange;
}

export interface ScheduledChange {
  planId: PlanId;
  planName: string;
  billingInterval: BillingInterval;
  startsAt: string;
}

/** What the workspace has too much of for a smaller plan. */
export interface PlanLimitViolation {
  resource: string;
  current: number;
  newLimit: number;
}

export interface PlanChangeResult {
  success: boolean;
  violations?: PlanLimitViolation[];
}

export interface SubscriptionCheckoutResponse {
  checkoutUrl: string;
}

export interface BillingPortalResponse {
  portalUrl: string;
}

export interface Addon {
  id: string;
  workspaceId: string;
  addonType: AddonType;
  stripeSubscriptionItemId: string;
  stripePriceId: string;
  quantity: number;
  bundleSize?: CreditsBundle;
}

export interface EffectiveLimits {
  maxSeats: number | null;
  maxPhoneAliases: number | null;
  maxEmailAliases: number | null;
  maxKnowledgeBases: number | null;
  maxMessageCredits: number | null;
  whitelabelEnabled: boolean;
}

export interface CreditBalance {
  balance: number | null;
  unlimited: boolean;
}


export interface OverageStatus {
  enabled: boolean;
  pendingCredits: number;
  pendingUsd: string;
  settlementInProgress: boolean;
  globalThresholdUsd: number;
}

export interface CreateSubscriptionDto {
  planId: PlanId;
  interval: BillingInterval;
}

export interface ChangePlanDto {
  newPlanId: PlanId;
  interval: BillingInterval;
}

export interface AddAddonDto {
  addonType: AddonType;
  quantity: number;
  bundleSize?: CreditsBundle;
}

export interface RemoveAddonDto {
  addonType: AddonType;
  quantity: number;
}
