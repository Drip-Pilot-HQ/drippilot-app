"use client";

import { useState } from "react";
import { AlertCircle, Plus, Send, X } from "lucide-react";
import { Button } from "@/components/branding/Button";
import { useWorkspaceRole } from "@/lib/hooks/use-workspace-role";
import {
  useCreateOutboundWebhookMutation,
  useOutboundWebhooksQuery,
} from "@/store/server/outbound-webhook.queries";
import {
  OutboundWebhookForm,
  OutboundWebhookFormValues,
} from "./OutboundWebhookForm";
import { OutboundWebhookRow, OutboundRowPanel } from "./OutboundWebhookRow";
import { OutboundWebhookDocs } from "./OutboundWebhookDocs";
import { OutboundSecretRevealModal } from "./OutboundSecretRevealModal";
import { WebhookListSkeleton } from "./WebhookSkeleton";

interface CreatedSecretState {
  secret: string;
  name: string;
  url: string;
}

/**
 * Outbound webhooks (lead.status_changed) on the Integrations page.
 * Same layout as the inbound section in IntegrationClient.
 */
export function OutboundWebhooksSection() {
  const { isOwnerOrAdmin } = useWorkspaceRole();
  const {
    data: webhooks = [],
    isLoading,
    isError,
    refetch,
  } = useOutboundWebhooksQuery();
  const createMutation = useCreateOutboundWebhookMutation();

  const [isCreating, setIsCreating] = useState(false);
  const [openRow, setOpenRow] = useState<{
    id: string;
    panel: OutboundRowPanel;
  } | null>(null);
  const [createdSecret, setCreatedSecret] = useState<CreatedSecretState | null>(
    null,
  );

  const handleStartCreate = () => {
    setIsCreating(true);
    setOpenRow(null);
  };

  const handleCreate = async (values: OutboundWebhookFormValues) => {
    if (!values.acknowledgmentVersion) {
      throw new Error("Accept the Integration Responsibility Confirmation");
    }
    const result = await createMutation.mutateAsync({
      name: values.name,
      url: values.url,
      statusFilter: values.statusFilter,
      acknowledgment: { accepted: true, version: values.acknowledgmentVersion },
    });
    setCreatedSecret({
      secret: result.secret,
      name: result.name,
      url: result.url,
    });
    setIsCreating(false);
  };

  return (
    <section className="space-y-4" data-testid="outbound-webhooks-section">
      {/* ── Section Header ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">
            Outbound Webhooks
          </h2>
          <p className="text-slate-500 mt-1">
            Send leads to your CRM or automations the moment the AI marks them
            hot, warm, cold or converted
          </p>
        </div>
        {isOwnerOrAdmin && !isCreating && (
          <Button
            onClick={handleStartCreate}
            className="rounded-xl h-10 px-4 text-sm w-full md:w-auto flex-none"
          >
            <div className="flex items-center gap-2 justify-center">
              <Plus className="w-4 h-4" />
              <span className="font-semibold whitespace-nowrap">
                New Outbound Webhook
              </span>
            </div>
          </Button>
        )}
      </div>

      {/* ── Inline Create Form ── */}
      {isOwnerOrAdmin && isCreating && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-slate-100">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-slate-900">
                New outbound webhook
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                You&apos;ll get a signing secret to verify each request
              </p>
            </div>
            <button
              onClick={() => setIsCreating(false)}
              className="shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              aria-label="Cancel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-4 sm:p-6">
            <OutboundWebhookForm
              requireAcknowledgment
              isSubmitting={createMutation.isPending}
              submitLabel="Create Webhook"
              onCancel={() => setIsCreating(false)}
              onSubmit={handleCreate}
            />
          </div>
        </div>
      )}

      {/* ── Webhook List ── */}
      {isLoading ? (
        <WebhookListSkeleton />
      ) : isError ? (
        <div className="flex flex-col items-center justify-center py-12 px-6 text-center bg-white border border-slate-200 rounded-2xl">
          <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center mb-4 text-rose-400">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-900 mb-1">
            Couldn&apos;t load outbound webhooks
          </h3>
          <p className="text-sm text-slate-500 max-w-sm mb-5">
            Check your connection and try again.
          </p>
          <Button
            variant="outline"
            onClick={() => refetch()}
            className="rounded-xl px-5 h-10 text-sm"
          >
            Retry
          </Button>
        </div>
      ) : webhooks.length === 0 && !isCreating ? (
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center bg-white border border-slate-200 rounded-2xl">
          <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center mb-4 text-slate-300">
            <Send className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-900 mb-1">
            No outbound webhooks yet
          </h3>
          <p className="text-sm text-slate-500 max-w-sm mb-6">
            Send hot and warm leads to Zapier, Make, n8n or your own app as soon
            as the AI qualifies them.
          </p>
          {isOwnerOrAdmin && (
            <Button
              onClick={handleStartCreate}
              className="rounded-xl px-5 h-10 text-sm"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Outbound Webhook
            </Button>
          )}
        </div>
      ) : (
        webhooks.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100 overflow-hidden">
            {webhooks.map((webhook) => (
              <OutboundWebhookRow
                key={webhook.id}
                webhook={webhook}
                openPanel={openRow?.id === webhook.id ? openRow.panel : null}
                onOpenPanel={(panel) => {
                  setOpenRow(panel ? { id: webhook.id, panel } : null);
                  setIsCreating(false);
                }}
                isOwnerOrAdmin={isOwnerOrAdmin}
              />
            ))}
          </div>
        )
      )}

      {/* ── Docs ── */}
      <OutboundWebhookDocs />

      {/* ── Secret Reveal Modal ── */}
      {createdSecret && (
        <OutboundSecretRevealModal
          isOpen={true}
          onClose={() => setCreatedSecret(null)}
          secret={createdSecret.secret}
          webhookName={createdSecret.name}
          webhookUrl={createdSecret.url}
        />
      )}
    </section>
  );
}
