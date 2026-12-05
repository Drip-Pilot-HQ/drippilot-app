export type SuppressionChannel = "sms" | "email" | "manual" | "import" | "api";

export type SuppressionSource =
  | "inbound_sms_reply"
  | "inbound_email_reply"
  | "manual_status_change"
  | "manual_entry"
  | "csv_import"
  | "api"
  | "inbound_webhook"
  | "backfill";

export type SuppressionStatus = "active" | "removed";

export interface Suppression {
  id: string;
  workspaceId: string;
  phone: string | null;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  originalLeadId: string | null;
  channel: SuppressionChannel;
  source: SuppressionSource;
  matchedKeyword: string | null;
  optedOutAt: string;
  createdByUserId: string | null;
  createdAt: string;
  updatedAt: string;
  status: SuppressionStatus;
  removedAt: string | null;
  removedByUserId: string | null;
  removalReason: string | null;
}

export interface SuppressionFilters {
  search?: string;
  channel?: SuppressionChannel;
  source?: SuppressionSource;
  status?: SuppressionStatus | "all";
  from?: string;
  to?: string;
}

export interface PaginatedSuppressions {
  data: Suppression[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface CreateSuppressionDto {
  phone?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
}

export const SUPPRESSION_CHANNEL_LABELS: Record<SuppressionChannel, string> = {
  sms: "SMS",
  email: "Email",
  manual: "Manual",
  import: "Import",
  api: "API",
};

export const SUPPRESSION_SOURCE_LABELS: Record<SuppressionSource, string> = {
  inbound_sms_reply: "SMS reply",
  inbound_email_reply: "Email reply",
  manual_status_change: "Status changed",
  manual_entry: "Added manually",
  csv_import: "CSV import",
  api: "API",
  inbound_webhook: "Inbound webhook",
  backfill: "Existing unsubscribed lead",
};
