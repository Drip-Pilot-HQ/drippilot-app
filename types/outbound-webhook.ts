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
