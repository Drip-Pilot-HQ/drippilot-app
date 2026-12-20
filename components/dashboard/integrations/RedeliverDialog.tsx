"use client";

import { useState } from "react";
import { AxiosError } from "axios";
import { AlertTriangle, Info, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/branding/Button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/common/Select";
import { SuppressionDialogShell } from "@/components/dashboard/leads/unsubscribed/SuppressionDialogShell";
import {
  REDELIVER_INLINE_ERROR_STATUSES,
  useRedeliverMutation,
} from "@/store/server/outbound-webhook.queries";
import {
  REDELIVERY_REASONS,
  RedeliveryReason,
  WebhookDelivery,
} from "@/types/outbound-webhook";

interface RedeliverDialogProps {
  webhookId: string;
  delivery: WebhookDelivery;
  onClose: () => void;
}

type InlineErrorStatus = (typeof REDELIVER_INLINE_ERROR_STATUSES)[number];

/** Explained here instead of the global toast (the request skips it for these), and the dialog stays open. */
const INLINE_ERRORS: Record<InlineErrorStatus, string> = {
  429: "Too many redeliveries. Wait a minute and try again.",
  503: "Couldn't check the Unsubscribed list. Try again in a moment.",
};

const isInlineErrorStatus = (status: number): status is InlineErrorStatus =>
  (REDELIVER_INLINE_ERROR_STATUSES as readonly number[]).includes(status);

export function RedeliverDialog({
  webhookId,
  delivery,
  onClose,
}: RedeliverDialogProps) {
  const [reason, setReason] = useState<RedeliveryReason | "">("");
  const [confirmed, setConfirmed] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);
  const redeliver = useRedeliverMutation();
  const wasDelivered = delivery.status === "succeeded";
  const canSubmit =
    reason !== "" && (!wasDelivered || confirmed) && !redeliver.isPending;
  const lead = delivery.lead.name || delivery.lead.email || "Lead";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setInlineError(null);
    try {
      await redeliver.mutateAsync({
        webhookId,
        deliveryId: delivery.id,
        request: { reason, confirmDuplicateRisk: wasDelivered && confirmed },
      });
      toast.success("Redelivery queued");
      onClose();
    } catch (error: unknown) {
      const status =
        error instanceof AxiosError ? error.response?.status : undefined;
      if (status !== undefined && isInlineErrorStatus(status)) {
        setInlineError(INLINE_ERRORS[status]);
        return;
      }
      // Other errors (unsubscribed, on the Unsubscribed list, already being
      // delivered, …) are shown by the global toast with the API's message.
      onClose();
    }
  };

  return (
    <SuppressionDialogShell
      title="Redeliver this event?"
      subtitle={`${lead} · ${delivery.eventId}`}
      onClose={onClose}
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-4"
        data-testid="redeliver-form"
      >
        {wasDelivered ? (
          <div
            className="flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-xs text-amber-800 leading-relaxed"
            data-testid="redeliver-duplicate-warning"
          >
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>
              This sends the same event, with the same event ID and data, to
              your endpoint again. If your system already processed it, this may
              create a duplicate record unless your integration ignores repeated
              event IDs. Only redeliver if you&apos;ve confirmed the original
              wasn&apos;t processed.
            </span>
          </div>
        ) : (
          <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 leading-relaxed">
            <Info className="w-4 h-4 mt-0.5 shrink-0" />
            <span>
              This sends the same event again now, with the same event ID and
              data. Your endpoint may already have received it if an earlier
              attempt timed out.
            </span>
          </div>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="redeliver-reason"
            className="block text-sm font-medium text-slate-700"
          >
            Reason
          </label>
          <Select
            value={reason}
            onValueChange={(value) => setReason(value as RedeliveryReason)}
          >
            <SelectTrigger id="redeliver-reason" data-testid="redeliver-reason">
              <SelectValue placeholder="Choose a reason" />
            </SelectTrigger>
            <SelectContent>
              {REDELIVERY_REASONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {wasDelivered && (
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="w-5 h-5 mt-0.5 rounded-md accent-primary cursor-pointer shrink-0"
              data-testid="redeliver-confirm"
            />
            <span className="text-sm text-slate-700">
              I&apos;ve checked that the receiving system didn&apos;t process
              this event.
            </span>
          </label>
        )}

        <p className="text-[11px] text-slate-400">
          The request is recorded in this delivery&apos;s history with your name
          and reason.
        </p>

        {inlineError && (
          <p
            role="alert"
            className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-600"
          >
            {inlineError}
          </p>
        )}

        <div className="flex gap-3 pt-1">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="flex-1 rounded-xl h-11"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={!canSubmit}
            className="flex-1 rounded-xl h-11"
          >
            {redeliver.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              "Redeliver"
            )}
          </Button>
        </div>
      </form>
    </SuppressionDialogShell>
  );
}
