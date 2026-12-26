export interface EmailAlias {
  id: string;
  workspaceId: string;
  emailAlias: string;
  senderName: string | null;
  /** Null for an address at drippilot.com. */
  sendingDomainId: string | null;
  assignedUserIds?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PhoneNumber {
  id: string;
  workspaceId: string;
  phoneNumber: string;
  sid: string;
  provider: string;
  assignedUserIds?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AssignEmailAliasDto {
  userIds: string[];
}

export interface AssignPhoneNumberDto {
  userIds: string[];
}

export interface CreateEmailAliasDto {
  emailAlias: string;
  senderName?: string | null;
  sendingDomainId?: string;
}

export interface SendingDomainRecord {
  type: string;
  name: string;
  value: string;
  isFound: boolean;
}

export interface SendingDomain {
  id: string;
  name: string;
  status: "pending" | "verified" | "failed";
  /** Empty while the domain is still being set up. */
  dnsRecords: SendingDomainRecord[];
  lastCheckedAt: string | null;
  /** Set while a verified domain does not pass its check. */
  failingSince: string | null;
}

export interface SendingDomains {
  isEnabled: boolean;
  domains: SendingDomain[];
}

export interface UpdateEmailAliasDto {
  emailAlias: string;
  senderName?: string | null;
}

export interface SearchPhoneNumbersDto {
  areaCode: string;
  limit?: number;
}

export interface BuyPhoneNumberDto {
  phoneNumber: string;
}

export interface AvailablePhoneNumber {
  phoneNumber: string;
  friendlyName: string;
  locality?: string;
  region?: string;
  isoCountry?: string;
}
