"use client";

import { useState } from "react";
import {
  MoreVertical,
  Trash2,
  Pencil,
  Copy,
  Check,
  Power,
  PowerOff,
  Loader2,
  ChevronDown,
  ChevronUp,
  Send,
  ScrollText,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  X,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { OutboundWebhook, TestSendResult } from "@/types/outbound-webhook";
import {
  useDeleteOutboundWebhookMutation,
  useTestOutboundWebhookMutation,
  useUpdateOutboundWebhookMutation,
} from "@/store/server/outbound-webhook.queries";
import { useConfirm } from "@/components/branding/ConfirmProvider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/common/DropdownMenu";
import {
  OutboundWebhookForm,
  OutboundWebhookFormValues,
  STATUS_CHIP_STYLES,
} from "./OutboundWebhookForm";
import { OutboundSecretPanel } from "./OutboundSecretPanel";
import { OutboundDeliveryLog } from "./OutboundDeliveryLog";
import { ShieldAlert } from "lucide-react";
import { AcknowledgmentModal } from "@/components/dashboard/consent/AcknowledgmentModal";
import { useAcknowledgeOutboundWebhookMutation } from "@/store/server/consent.queries";

export type OutboundRowPanel = "edit" | "deliveries" | null;

interface OutboundWebhookRowProps {
  webhook: OutboundWebhook;
  openPanel: OutboundRowPanel;
  onOpenPanel: (panel: OutboundRowPanel) => void;
  isOwnerOrAdmin: boolean;
}

function TestResultBanner({
  result,
  onDismiss,
}: {
  result: TestSendResult;
  onDismiss: () => void;
}) {
  return (
    <div
      role="status"
      data-testid="outbound-test-result"
      className={cn(
        "mt-3 flex items-start gap-3 rounded-xl border px-4 py-3 text-xs",
        result.succeeded
          ? "border-emerald-100 bg-emerald-50 text-emerald-800"
          : "border-rose-100 bg-rose-50 text-rose-700",
      )}
    >
      {result.succeeded ? (
        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
      ) : (
        <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
      )}
      <div className="min-w-0 flex-1 space-y-1">
        <p className="font-semibold">
          {result.succeeded ? "Test delivered" : "Test failed"}
          {result.statusCode !== null && (
            <span className="font-mono"> · HTTP {result.statusCode}</span>
          )}
          <span className="font-normal"> · {result.durationMs}ms</span>
        </p>
        {result.error && !result.succeeded && <p>{result.error}</p>}
        {result.responseBody && (
          <pre className="whitespace-pre-wrap break-all font-mono text-[11px] opacity-80 max-h-24 overflow-y-auto">
            {result.responseBody}
          </pre>
        )}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        className="shrink-0 p-0.5 rounded hover:bg-black/5"
        aria-label="Dismiss test result"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export function OutboundWebhookRow({
  webhook,
  openPanel,
  onOpenPanel,
  isOwnerOrAdmin,
}: OutboundWebhookRowProps) {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [testResult, setTestResult] = useState<TestSendResult | null>(null);

  const deleteMutation = useDeleteOutboundWebhookMutation();
  const updateMutation = useUpdateOutboundWebhookMutation();
  const testMutation = useTestOutboundWebhookMutation();
  const acknowledgeMutation = useAcknowledgeOutboundWebhookMutation();
  const [isAcknowledgmentOpen, setIsAcknowledgmentOpen] = useState(false);
  const confirm = useConfirm();

  const isAutoPaused = !webhook.isActive && !!webhook.disabledReason;

  const copyUrl = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await navigator.clipboard.writeText(webhook.url);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const togglePanel = (panel: Exclude<OutboundRowPanel, null>) =>
    onOpenPanel(openPanel === panel ? null : panel);

  const handleDelete = async () => {
    const ok = await confirm({
      title: "Delete Outbound Webhook",
      description: `Delete "${webhook.name}"? Lead updates will stop being sent to this URL and pending deliveries are cancelled.`,
      confirmLabel: "Delete Webhook",
      variant: "danger",
    });
    if (ok) await deleteMutation.mutateAsync(webhook.id);
  };

  const handleToggleActive = async () => {
    if (webhook.isActive) {
      const ok = await confirm({
        title: "Pause Webhook",
        description:
          "No new deliveries will be created while paused, and pending ones are cancelled. Resuming does not resend missed updates.",
        confirmLabel: "Pause",
        variant: "warning",
      });
      if (!ok) return;
    }
    await updateMutation.mutateAsync({
      id: webhook.id,
      dto: { isActive: !webhook.isActive },
    });
  };

  const handleTest = async () => {
    setTestResult(null);
    const result = await testMutation.mutateAsync(webhook.id);
    setTestResult(result);
  };

  const handleSave = async (values: OutboundWebhookFormValues) => {
    await updateMutation.mutateAsync({ id: webhook.id, dto: values });
    onOpenPanel(null);
  };

  const isBusy =
    deleteMutation.isPending ||
    updateMutation.isPending ||
    testMutation.isPending;

  return (
    <div
      className={cn(openPanel && "bg-slate-50/40")}
      data-testid="outbound-webhook-row"
    >
      {/* ── Row ── */}
      <div className="px-4 py-4 sm:px-6">
        <div className="flex items-center gap-4">
          <div className="flex-1 min-w-0 space-y-1.5">
            {/* Name + status */}
            <div className="flex items-center gap-2.5 min-w-0">
              {isBusy ? (
                <Loader2 className="w-2.5 h-2.5 shrink-0 animate-spin text-slate-400" />
              ) : (
                <span
                  title={webhook.isActive ? "Active" : "Paused"}
                  className={cn(
                    "w-2 h-2 rounded-full shrink-0",
                    webhook.isActive
                      ? "bg-emerald-500"
                      : isAutoPaused
                        ? "bg-rose-400"
                        : "bg-slate-300",
                  )}
                />
              )}
              <h3 className="text-sm font-semibold text-slate-900 truncate">
                {webhook.name}
              </h3>
              {!webhook.isActive && !isAutoPaused && (
                <span className="text-xs text-slate-400 shrink-0">Paused</span>
              )}
              {isAutoPaused && (
                <span
                  className="inline-flex items-center gap-1 shrink-0 rounded-md bg-rose-50 px-1.5 py-0.5 text-[11px] font-semibold text-rose-600"
                  title={webhook.disabledReason ?? undefined}
                  data-testid="outbound-auto-paused"
                >
                  <AlertTriangle className="w-3 h-3" />
                  Auto-paused
                </span>
              )}
              {!webhook.acknowledgment && isOwnerOrAdmin && (
                <button
                  type="button"
                  onClick={() => setIsAcknowledgmentOpen(true)}
                  className="inline-flex items-center gap-1 shrink-0 rounded-md bg-amber-50 px-1.5 py-0.5 text-[11px] font-semibold text-amber-700 hover:bg-amber-100"
                  title="This webhook was created before the Integration Responsibility Confirmation existed. It keeps delivering."
                  data-testid="outbound-acknowledgment-missing"
                >
                  <ShieldAlert className="w-3 h-3" />
                  Review &amp; accept terms
                </button>
              )}
            </div>

            {/* URL */}
            <div className="flex items-center gap-1.5 min-w-0 max-w-xl">
              <code
                className="text-xs text-slate-400 font-mono truncate"
                title={webhook.url}
              >
                {webhook.url}
              </code>
              {isOwnerOrAdmin && (
                <button
                  onClick={copyUrl}
                  className="shrink-0 p-1 rounded-md text-slate-300 hover:text-slate-500 hover:bg-slate-100 transition-colors"
                  title="Copy URL"
                >
                  {copiedUrl ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </div>

            {/* Meta */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
              <span
                className="inline-flex flex-wrap items-center gap-1"
                aria-label="Sends when status becomes"
              >
                {webhook.statusFilter.map((status) => (
                  <span
                    key={status}
                    className={cn(
                      "rounded-md border px-1.5 py-0.5 text-[11px] font-semibold capitalize",
                      STATUS_CHIP_STYLES[status],
                    )}
                  >
                    {status}
                  </span>
                ))}
              </span>
              <span className="hidden sm:inline">
                Created{" "}
                {formatDistanceToNow(new Date(webhook.createdAt), {
                  addSuffix: true,
                })}
              </span>
            </div>

            {isAutoPaused && (
              <p className="text-xs text-rose-500">{webhook.disabledReason}</p>
            )}
          </div>

          {/* Actions — OWNER/ADMIN only */}
          {isOwnerOrAdmin && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => togglePanel("deliveries")}
                className={cn(
                  "hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                  openPanel === "deliveries"
                    ? "bg-slate-900 text-white hover:bg-slate-700"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-100",
                )}
              >
                <ScrollText className="w-3.5 h-3.5" />
                Logs
              </button>
              <button
                onClick={() => togglePanel("edit")}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                  openPanel === "edit"
                    ? "bg-slate-900 text-white hover:bg-slate-700"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-100",
                )}
              >
                <Pencil className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Edit</span>
                {openPanel === "edit" ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none"
                    aria-label="More actions"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuItem onClick={handleTest}>
                    <Send className="w-3.5 h-3.5 text-primary" />
                    Send Test
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => togglePanel("deliveries")}>
                    <ScrollText className="w-3.5 h-3.5 text-slate-500" />
                    Delivery Log
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleToggleActive}>
                    {webhook.isActive ? (
                      <>
                        <PowerOff className="w-3.5 h-3.5 text-amber-500" />
                        Pause Webhook
                      </>
                    ) : (
                      <>
                        <Power className="w-3.5 h-3.5 text-emerald-500" />
                        Resume Webhook
                      </>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleDelete} variant="danger">
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Webhook
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>

        {testMutation.isPending && (
          <p className="mt-3 inline-flex items-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-3.5 h-3.5 animate-spin" /> Sending a signed
            test payload…
          </p>
        )}
        {testResult && (
          <TestResultBanner
            result={testResult}
            onDismiss={() => setTestResult(null)}
          />
        )}
      </div>

      {/* ── Expanded Edit Form ── */}
      {openPanel === "edit" && isOwnerOrAdmin && (
        <div className="border-t border-slate-100 px-4 py-5 sm:px-6 sm:py-6 space-y-6">
          <OutboundWebhookForm
            initialValues={{
              name: webhook.name,
              url: webhook.url,
              statusFilter: webhook.statusFilter,
            }}
            isSubmitting={updateMutation.isPending}
            submitLabel="Save Changes"
            onCancel={() => onOpenPanel(null)}
            onSubmit={handleSave}
          />
          <div className="border-t border-slate-100 pt-5">
            <OutboundSecretPanel webhookId={webhook.id} />
          </div>
        </div>
      )}

      {/* ── Expanded Delivery Log ── */}
      {openPanel === "deliveries" && isOwnerOrAdmin && (
        <div className="border-t border-slate-100 px-4 py-5 sm:px-6 sm:py-6">
          <OutboundDeliveryLog
            webhookId={webhook.id}
            canRedeliver={isOwnerOrAdmin}
          />
        </div>
      )}
      {isAcknowledgmentOpen && (
        <AcknowledgmentModal
          kind="outbound_webhook_ack"
          subject={webhook.name}
          onAccept={(version) =>
            acknowledgeMutation.mutateAsync({ webhookId: webhook.id, version })
          }
          onClose={() => setIsAcknowledgmentOpen(false)}
        />
      )}
    </div>
  );
}
