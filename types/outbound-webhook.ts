import { AcceptedAcknowledgment } from "./consent";
/** Statuses an outbound webhook can subscribe to. "unsubscribed" is intentionally not offered. */
export type SubscribableStatus = "hot" | "warm" | "cold" | "converted";

export const SUBSCRIBABLE_STATUSES: {
  value: SubscribableStatus;
  label: string;
}[] = [
  { value: "hot", label: "Hot" },
  { value: "warm", label: "Warm" },
  { value: "cold", label: "Cold" },
  { value: "converted", label: "Converted" },
];

export interface OutboundWebhook {
  id: string;
  workspaceId: string;
  name: string;
  /** Full URL for owners/admins; origin only for members. */
  url: string;
  statusFilter: SubscribableStatus[];
  isActive: boolean;
  /** Set when the webhook was paused automatically (410 Gone or repeated failures). */
  disabledReason: string | null;
  consecutiveFailures: number;
  createdByUserId: string | null;
  createdAt: string;
  updatedAt: string;
  /** Latest accepted Integration Responsibility Confirmation, or null (older webhooks). */
  acknowledgment?: AcceptedAcknowledgment | null;
}

export interface OutboundWebhookCreated extends OutboundWebhook {
  secret: string;
}

export interface CreateOutboundWebhookDto {
  name: string;
  url: string;
  statusFilter: SubscribableStatus[];
  /** Required: the Integration Responsibility Confirmation the user accepted. */
  acknowledgment: { accepted: true; version: string };
}

export interface UpdateOutboundWebhookDto {
  name?: string;
  url?: string;
  statusFilter?: SubscribableStatus[];
  isActive?: boolean;
}

export interface TestSendResult {
  succeeded: boolean;
  statusCode: number | null;
  durationMs: number;
  responseBody: string | null;
  error: string | null;
  eventId: string;
}

export type DeliveryStatus =
  | "pending"
  | "in_progress"
  | "succeeded"
  | "failed"
  | "dead"
  | "cancelled";

export interface WebhookDelivery {
  id: string;
  eventId: string;
  status: DeliveryStatus;
  attemptCount: number;
  nextAttemptAt: string | null;
  lastResponseCode: number | null;
  lastResponseBody: string | null;
  lastError: string | null;
  lastDurationMs: number | null;
  deliveredAt: string | null;
  createdAt: string;
  updatedAt: string;
  lead: { id: string; name: string | null; email: string | null };
  previousStatus: string | null;
  newStatus: string;
  /** What triggered the latest attempt: the system, or an owner/admin (manual redelivery). */
  lastAttemptTrigger: AttemptTrigger;
  redeliveryCount: number;
  lastRedelivery: { requestedAt: string; result: RedeliveryResult } | null;
}

export type AttemptTrigger = "automatic" | "manual";

export type RedeliveryResult = "pending" | "succeeded" | "failed" | "cancelled";

export type RedeliveryReason =
  | "receiver_down"
  | "integration_turned_off"
  | "not_processed"
  | "testing"
  | "other";

export const REDELIVERY_REASONS: { value: RedeliveryReason; label: string }[] =
  [
    { value: "receiver_down", label: "Receiver was down" },
    { value: "integration_turned_off", label: "Integration was turned off" },
    { value: "not_processed", label: "Receiver didn't process it" },
    { value: "testing", label: "Testing" },
    { value: "other", label: "Other" },
  ];

export interface RedeliverRequest {
  reason: RedeliveryReason;
  confirmDuplicateRisk: boolean;
}

export interface Redelivery {
  id: string;
  requestedBy: {
    type: "user" | "api_key" | "deleted_user";
    name: string | null;
    email: string | null;
  };
  requestedAt: string;
  reason: RedeliveryReason | null;
  previousStatus: DeliveryStatus;
  previousResponseCode: number | null;
  previousDeliveredAt: string | null;
  previousAttemptTrigger: AttemptTrigger;
  result: RedeliveryResult;
  resultResponseCode: number | null;
  resultDurationMs: number | null;
  resultError: string | null;
  completedAt: string | null;
}

export interface PaginatedDeliveries {
  data: WebhookDelivery[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}
