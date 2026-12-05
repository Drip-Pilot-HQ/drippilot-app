import { LeadConsentConfirmation, LeadConsentSource } from "./consent";
export enum LeadStatus {
  HOT = "hot",
  WARM = "warm",
  COLD = "cold",
  CONVERTED = "converted",
  UNSUBSCRIBED = "unsubscribed",
}

export interface EnrolledCampaignSummary {
  id: string;
  name: string;
  campaignStatus: "active" | "paused" | "draft";
}

export interface CampaignHistoryItem {
  campaignId: string;
  campaignName: string;
  campaignStatus: "active" | "paused" | "draft";
  lastStepNumber: number;
  status: "success" | "skipped" | "failed";
  logMessage: string | null;
  executedAt: string | null;
}

export interface Lead {
  id: string;
  workspaceId: string;
  assignedUserId?: string | null;
  email?: string;
  phone?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  address?: string;
  tags: string[];
  leadStatus: LeadStatus;
  /** Status before the most recent change; null if it has not changed since this was tracked. */
  previousStatus?: LeadStatus | null;
  statusChangedAt?: string | null;
  conversationSummary?: string | null;
  conversationSummaryUpdatedAt?: string | null;
  /** How consent was captured when the lead was added; null for leads added before consent recording. */
  consentSource?: LeadConsentSource | null;
  consentRecordId?: string | null;
  consentRecordedAt?: string | null;
  enrolledCampaigns?: EnrolledCampaignSummary[];
  campaignHistory?: CampaignHistoryItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateLeadDto {
  email?: string;
  phone?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  address?: string;
  tags?: string[];
  leadStatus?: LeadStatus;
  /** Required by the backend for dashboard creates. */
  consent?: LeadConsentConfirmation;
}

export interface UpdateLeadDto {
  email?: string;
  phone?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  address?: string;
  tags?: string[];
}

export interface UpdateLeadStatusDto {
  leadStatus: LeadStatus;
}

export interface SearchLeadsDto {
  search?: string;
  status?: LeadStatus[];
  tags?: string[];
  sortBy?: "createdAt" | "updatedAt" | "name";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
  includeCampaigns?: boolean;
  assignedUserId?: string;
  viewMode?: "team" | "personal";
}

export interface AssignLeadDto {
  assignedUserId: string | null;
}

export interface BulkAssignLeadsDto {
  leadIds: string[];
  assignedUserId: string | null;
}

export interface PaginatedLeadsResponse {
  data: Lead[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

/** A CSV row skipped because the contact opted out (on the workspace suppression list). */
export interface SuppressedImportRow {
  /** 1-based data row number in the file (header excluded). */
  row: number;
  email: string | null;
  phone: string | null;
}

export interface ImportLeadsResult {
  success: boolean;
  totalRows: number;
  processedCount: number;
  skippedCount: number;
  insertedCount: number;
  suppressedCount?: number;
  suppressedRows?: SuppressedImportRow[];
  suppressedRowsTruncated?: boolean;
  message: string;
}
