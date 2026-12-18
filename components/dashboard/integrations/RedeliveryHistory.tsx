"use client";

import { format } from "date-fns";
import { AlertCircle, Loader2, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDeliveryRedeliveriesQuery } from "@/store/server/outbound-webhook.queries";
import {
  DeliveryStatus,
  REDELIVERY_REASONS,
  Redelivery,
  RedeliveryResult,
} from "@/types/outbound-webhook";
import { ManualTriggerIcon } from "./ManualTriggerIcon";

const RESULT_LABELS: Record<RedeliveryResult, string> = {
  pending: "Queued",
  succeeded: "Delivered",
  failed: "Failed",
  cancelled: "Not sent",
};

const RESULT_STYLES: Record<RedeliveryResult, string> = {
  pending: "bg-slate-100 text-slate-600",
  succeeded: "bg-emerald-50 text-emerald-700",
  failed: "bg-rose-50 text-rose-700",
  cancelled: "bg-slate-100 text-slate-500",
};

const ORIGINAL_LABELS: Partial<Record<DeliveryStatus, string>> = {
  succeeded: "Delivered",
  failed: "Retrying",
  dead: "Failed",
};

const when = (value: string) => format(new Date(value), "d MMM, HH:mm");

function requester(entry: Redelivery): string {
  const person = entry.requestedBy.name || entry.requestedBy.email;
  if (entry.requestedBy.type === "deleted_user") return "Deleted user";
  if (entry.requestedBy.type === "api_key")
    return person ? `API key (${person})` : "API key";
  return person ?? "Unknown user";
}

function reasonLabel(entry: Redelivery): string | null {
  return (
    REDELIVERY_REASONS.find((r) => r.value === entry.reason)?.label ?? null
  );
}

interface RedeliveryHistoryProps {
  webhookId: string;
  deliveryId: string;
}

/** The original outcome, then each manual redelivery in order. */
export function RedeliveryHistory({
  webhookId,
  deliveryId,
}: RedeliveryHistoryProps) {
  const { data, isLoading, isError } = useDeliveryRedeliveriesQuery(
    webhookId,
    deliveryId,
    true,
  );

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading history…
      </div>
    );
  }
  if (isError || !data) {
    return (
      <div className="flex items-center gap-2 text-xs text-rose-500">
        <AlertCircle className="w-3.5 h-3.5" /> Could not load the history.
      </div>
    );
  }
  if (data.length === 0) {
    return (
      <p className="text-xs text-slate-400">No manual redeliveries yet.</p>
    );
  }

  const chronological = [...data].reverse();
  const first = chronological[0];

  return (
    <ol className="space-y-2 text-xs" data-testid="redelivery-history">
      <li className="flex flex-wrap items-center gap-x-2 gap-y-1 text-slate-500">
        {first.previousAttemptTrigger === "manual" ? (
          <ManualTriggerIcon />
        ) : (
          <Zap className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
        )}
        <span className="font-semibold text-slate-700">Original</span>
        <span>
          {first.previousAttemptTrigger === "manual" ? "Manual" : "Automatic"}
        </span>
        <span>·</span>
        <span>
          {ORIGINAL_LABELS[first.previousStatus] ?? first.previousStatus}
        </span>
        {first.previousResponseCode !== null && (
          <span className="font-mono">{first.previousResponseCode}</span>
        )}
        {first.previousDeliveredAt && (
          <span>· {when(first.previousDeliveredAt)}</span>
        )}
      </li>
      {chronological.map((entry) => (
        <li
          key={entry.id}
          className="flex flex-wrap items-center gap-x-2 gap-y-1 text-slate-500"
          data-testid="redelivery-history-item"
        >
          <ManualTriggerIcon />
          <span className="font-semibold text-slate-700">Redelivery</span>
          <span>
            by {requester(entry)} · {when(entry.requestedAt)}
          </span>
          {reasonLabel(entry) && <span>· {reasonLabel(entry)}</span>}
          <span
            className={cn(
              "inline-flex px-1.5 py-0.5 rounded-md font-semibold",
              RESULT_STYLES[entry.result],
            )}
          >
            {RESULT_LABELS[entry.result]}
          </span>
          {entry.resultResponseCode !== null && (
            <span className="font-mono">{entry.resultResponseCode}</span>
          )}
          {entry.resultError && (
            <span
              className={cn(
                "truncate max-w-[260px]",
                entry.result === "cancelled"
                  ? "text-slate-500"
                  : "text-rose-500",
              )}
              title={entry.resultError}
            >
              {entry.resultError}
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
