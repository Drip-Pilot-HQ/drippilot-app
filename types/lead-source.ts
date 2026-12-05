import { AcceptedAcknowledgment } from "./consent";
import { LeadStatus } from "./lead";

export interface SourceRuleCondition {
  tags?: string[];
  leadStatus?: LeadStatus;
  matchMode?: "AND" | "OR";
}

export interface SourceRuleAction {
  campaignIds: string[];
}

export interface SourceRule {
  condition: SourceRuleCondition;
  action: SourceRuleAction;
}

export interface LeadSource {
  id: string;
  workspaceId: string;
  name: string;
  slug: string;
  isActive: boolean;
  rules: SourceRule[];
  defaultAssigneeId: string | null;
  /** Leads this source sent that were not added because the contact opted out. */
  suppressedSkipCount?: number;
  lastSuppressedSkipAt?: string | null;
  /** Latest accepted lead source consent acknowledgment, or null. */
  consentAcknowledgment?: AcceptedAcknowledgment | null;
  createdAt: string;
  updatedAt: string;
}

export interface AcknowledgmentAcceptance {
  accepted: true;
  version: string;
}

export interface CreateLeadSourceDto {
  name: string;
  rules?: SourceRule[];
  defaultAssigneeId?: string | null;
  consentAcknowledgment?: AcknowledgmentAcceptance;
}

export interface UpdateLeadSourceDto {
  name?: string;
  rules?: SourceRule[];
  isActive?: boolean;
  defaultAssigneeId?: string | null;
  consentAcknowledgment?: AcknowledgmentAcceptance;
}

export interface LeadSourceCreatedResponse extends LeadSource {
  secret: string;
}

export interface RegenerateSecretResponse {
  secret: string;
}
