import { Lead } from './lead'
export type OutreachChannel = 'email' | 'sms'
export type OutreachSenderType = 'lead' | 'ai' | 'system' | 'user'
export type OutreachDirection = 'inbound' | 'outbound'

export interface OutreachThread {
  id: string
  workspaceId: string
  leadId: string | null
  leadEmail: string | null
  leadPhone: string | null
  senderEmail: string | null
  senderPhone: string | null
  campaignId: string | null
  campaignName: string | null
  hasReplied: boolean
  aiResponseEnabled: boolean
  isUnmatched: boolean
  createdAt: string
  updatedAt: string
  lead: Lead | null
}

export interface OutreachMessage {
  id: string
  outreachId: string
  subject: string | null
  body: string
  channel: OutreachChannel
  senderType: OutreachSenderType
  direction: OutreachDirection
  providerMessageId: string | null
  createdAt: string
  /** Only in a message that could not be sent. */
  failedAt?: string
}

export interface LostThread {
  id: string
  workspaceId: string
  leadEmail: string | null
  leadPhone: string | null
  aiResponseEnabled: boolean
  createdAt: string
  updatedAt: string
}

export interface SendReplyDto {
  channel: OutreachChannel
  body: string
}

export interface ToggleAiResponseDto {
  enabled: boolean
}

export interface ThreadChannels {
  hasEmail: boolean
  hasPhone: boolean
  isEmailThread: boolean
  defaultChannel: OutreachChannel
}

export function getThreadChannels(
  thread: Pick<OutreachThread, 'leadEmail' | 'leadPhone' | 'senderEmail'>,
): ThreadChannels {
  const hasEmail = !!thread.leadEmail?.trim()
  const hasPhone = !!thread.leadPhone?.trim()
  const isEmailThread = hasEmail || !!thread.senderEmail?.trim()
  const defaultChannel: OutreachChannel = hasEmail ? 'email' : 'sms'
  return { hasEmail, hasPhone, isEmailThread, defaultChannel }
}

export function lostThreadToOutreach(lost: LostThread): OutreachThread {
  return {
    id: lost.id,
    workspaceId: lost.workspaceId,
    leadId: null,
    leadEmail: lost.leadEmail,
    leadPhone: lost.leadPhone,
    senderEmail: null,
    senderPhone: null,
    campaignId: null,
    campaignName: null,
    // Lost threads exist because someone wrote in — every message is inbound.
    hasReplied: true,
    aiResponseEnabled: lost.aiResponseEnabled,
    isUnmatched: true,
    createdAt: lost.createdAt,
    updatedAt: lost.updatedAt,
    lead: null,
  }
}
