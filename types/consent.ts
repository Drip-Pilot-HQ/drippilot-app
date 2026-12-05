export type AcknowledgmentKind =
  | "lead_manual_create"
  | "lead_csv_import"
  | "lead_api_standing"
  | "lead_api_request"
  | "lead_inbound_webhook_standing"
  | "outbound_webhook_ack";

/** One acknowledgment text exactly as the backend records it (by version + SHA-256). */
export interface Acknowledgment {
  kind: AcknowledgmentKind;
  version: string;
  title: string;
  text: string;
  textHash: string;
}

export type CurrentAcknowledgments = Record<AcknowledgmentKind, Acknowledgment>;

export interface AcceptedAcknowledgment {
  version: string;
  acceptedAt: string;
}

export interface ConsentStatus {
  enforcement: "warn" | "enforce";
  apiStandingAcknowledgment: AcceptedAcknowledgment | null;
}

/** Sent with dashboard lead creates/imports. */
export interface LeadConsentConfirmation {
  acknowledged: true;
  version: string;
}

export type LeadConsentSource =
  | "manual"
  | "csv_import"
  | "api"
  | "inbound_webhook"
  | "none";
