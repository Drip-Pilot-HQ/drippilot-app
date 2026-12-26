import type { Campaign } from "@/types/campaign";

/** What the campaign still needs before it can send. It can be prepared without. */
export function missingSenders(campaign: Campaign): string[] {
  const missing: string[] = [];
  if (campaign.emailBased && !campaign.emailAliasId) {
    missing.push("a sender address");
  }
  if (campaign.smsBased && !campaign.phoneAliasId) {
    missing.push("a phone number");
  }
  return missing;
}
