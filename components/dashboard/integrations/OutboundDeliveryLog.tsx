"use client";

import { Fragment, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import {
  AlertCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CustomSelect } from "@/components/common/CustomSelect";
import { useOutboundDeliveriesQuery } from "@/store/server/outbound-webhook.queries";
import { DeliveryStatus, WebhookDelivery } from "@/types/outbound-webhook";
import { ManualTriggerIcon } from "./ManualTriggerIcon";
import { RedeliverDialog } from "./RedeliverDialog";
import { RedeliveryHistory } from "./RedeliveryHistory";

const STATUS_LABELS: Record<DeliveryStatus, string> = {
  pending: "Pending",
  in_progress: "Sending",
  succeeded: "Delivered",
  failed: "Retrying",
  dead: "Failed",
  cancelled: "Cancelled",
};

const STATUS_STYLES: Record<DeliveryStatus, string> = {
  pending: "bg-slate-100 text-slate-600",
  in_progress: "bg-sky-50 text-sky-700",
  succeeded: "bg-emerald-50 text-emerald-700",
  failed: "bg-amber-50 text-amber-700",
  dead: "bg-rose-50 text-rose-700",
  cancelled: "bg-slate-100 text-slate-500",
};

const FILTER_OPTIONS = [
  { value: "all", label: "All deliveries" },
  ...(Object.keys(STATUS_LABELS) as DeliveryStatus[]).map((status) => ({
    value: status,
    label: STATUS_LABELS[status],
  })),
];

/** Statuses an owner/admin can redeliver by hand. */
const REDELIVERABLE: DeliveryStatus[] = ["succeeded", "failed", "dead"];

function redeliveryBadgeLabel(delivery: WebhookDelivery): string {
  if (delivery.lastRedelivery?.result === "pending") return "Redelivery queued";
  return delivery.redeliveryCount > 1
    ? `Redelivered ×${delivery.redeliveryCount}`
    : "Redelivered";
}

function leadLabel(delivery: WebhookDelivery): string {
  return delivery.lead.name || delivery.lead.email || "Lead";
}

function relative(value: string | null): string {
  return value
    ? formatDistanceToNow(new Date(value), { addSuffix: true })
    : "—";
}

interface OutboundDeliveryLogProps {
  webhookId: string;
  canRedeliver: boolean;
}

export function OutboundDeliveryLog({
  webhookId,
  canRedeliver,
}: OutboundDeliveryLogProps) {
  const [status, setStatus] = useState<DeliveryStatus | "all">("all");
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch, isFetching } =
    useOutboundDeliveriesQuery(webhookId, status, page, true);
  const [redelivering, setRedelivering] = useState<WebhookDelivery | null>(
    null,
  );
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const columnCount = canRedeliver ? 7 : 6;

  return (
    <div className="space-y-3" data-testid="delivery-log">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
          Delivery log
          {isFetching && !isLoading && (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" />
          )}
        </div>
        <div className="w-full sm:w-48">
          <CustomSelect
            value={status}
            onChange={(value) => {
              setStatus(value as DeliveryStatus | "all");
              setPage(1);
            }}
            options={FILTER_OPTIONS}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-12 rounded-xl bg-slate-100" />
          ))}
        </div>
      ) : isError ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-600">
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            Could not load the delivery log.
          </span>
          <button
            type="button"
            onClick={() => refetch()}
            className="text-xs font-semibold underline"
          >
            Retry
          </button>
        </div>
      ) : !data || data.data.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center rounded-xl border border-dashed border-slate-200">
          <Inbox className="w-5 h-5 text-slate-300 mb-2" />
          <p className="text-sm text-slate-500">
            No deliveries {status === "all" ? "yet" : "with this status"}
          </p>
          <p className="text-xs text-slate-400 mt-0.5">
            Deliveries appear here when the AI changes a lead&apos;s status.
            Logs are kept for 30 days.
          </p>
        </div>
      ) : (
        <>
          <div className="relative overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-3 py-2 font-medium">Lead</th>
                  <th className="px-3 py-2 font-medium">Change</th>
                  <th className="px-3 py-2 font-medium">Response</th>
                  <th className="px-3 py-2 font-medium">Attempts</th>
                  <th className="px-3 py-2 font-medium">Time</th>
                  {canRedeliver && (
                    <th className="px-3 py-2 font-medium">
                      <span className="sr-only">Actions</span>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {data.data.map((delivery) => {
                  const canRetryThis =
                    canRedeliver && REDELIVERABLE.includes(delivery.status);
                  const hasHistory = delivery.redeliveryCount > 0;
                  const isExpanded = expandedId === delivery.id;
                  return (
                    <Fragment key={delivery.id}>
                      <tr data-testid="delivery-row" className="align-top">
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={cn(
                                "inline-flex px-2 py-0.5 rounded-md font-semibold",
                                STATUS_STYLES[delivery.status],
                              )}
                            >
                              {STATUS_LABELS[delivery.status]}
                            </span>
                            {delivery.lastAttemptTrigger === "manual" && (
                              <ManualTriggerIcon />
                            )}
                          </div>
                          {hasHistory && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedId(isExpanded ? null : delivery.id)
                              }
                              aria-expanded={isExpanded}
                              className="mt-1 inline-flex items-center gap-0.5 rounded-md bg-violet-50 px-1.5 py-0.5 text-[10px] font-semibold text-violet-700 hover:bg-violet-100"
                              data-testid="redelivered-badge"
                            >
                              {redeliveryBadgeLabel(delivery)}
                              <ChevronDown
                                className={cn(
                                  "w-3 h-3 transition-transform",
                                  isExpanded && "rotate-180",
                                )}
                              />
                            </button>
                          )}
                        </td>
                        <td className="px-3 py-2.5 max-w-[160px]">
                          <div
                            className="truncate font-medium text-slate-700"
                            title={leadLabel(delivery)}
                          >
                            {leadLabel(delivery)}
                          </div>
                          <div
                            className="truncate font-mono text-[10px] text-slate-400"
                            title={delivery.eventId}
                          >
                            {delivery.eventId}
                          </div>
                        </td>
                        <td className="px-3 py-2.5 whitespace-nowrap text-slate-600 capitalize">
                          {delivery.previousStatus ?? "—"} →{" "}
                          <span className="font-semibold">
                            {delivery.newStatus}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 max-w-[200px]">
                          <div className="font-mono text-slate-700">
                            {delivery.lastResponseCode ?? "—"}
                          </div>
                          {delivery.lastError && (
                            <div
                              className="truncate text-[11px] text-rose-500"
                              title={delivery.lastError}
                            >
                              {delivery.lastError}
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600">
                          {delivery.attemptCount}
                          {delivery.lastDurationMs !== null && (
                            <span className="text-slate-400">
                              {" "}
                              · {delivery.lastDurationMs}ms
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 whitespace-nowrap text-slate-500">
                          <div
                            title={new Date(
                              delivery.createdAt,
                            ).toLocaleString()}
                          >
                            {relative(delivery.createdAt)}
                          </div>
                          {delivery.nextAttemptAt && (
                            <div className="text-[11px] text-amber-600">
                              next try {relative(delivery.nextAttemptAt)}
                            </div>
                          )}
                        </td>
                        {canRedeliver && (
                          <td className="px-3 py-2.5 text-right">
                            {canRetryThis && (
                              <button
                                type="button"
                                onClick={() => setRedelivering(delivery)}
                                className="inline-flex items-center gap-1 px-2 h-7 rounded-md text-[11px] font-semibold text-primary hover:bg-primary/10"
                                data-testid="redeliver-button"
                              >
                                <RotateCcw className="w-3 h-3" />
                                Redeliver
                              </button>
                            )}
                          </td>
                        )}
                      </tr>
                      {hasHistory && isExpanded && (
                        <tr className="bg-slate-50/60">
                          <td colSpan={columnCount} className="px-4 py-3">
                            <RedeliveryHistory
                              webhookId={webhookId}
                              deliveryId={delivery.id}
                            />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                Page {data.pagination.page} of {data.pagination.totalPages} ·{" "}
                {data.pagination.total} deliveries
              </span>
              <div className="flex gap-1">
                <button
                  type="button"
                  aria-label="Previous page"
                  disabled={!data.pagination.hasPrev}
                  onClick={() => setPage((p) => p - 1)}
                  className="p-1.5 rounded-md hover:bg-slate-100 disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next page"
                  disabled={!data.pagination.hasNext}
                  onClick={() => setPage((p) => p + 1)}
                  className="p-1.5 rounded-md hover:bg-slate-100 disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {redelivering && (
        <RedeliverDialog
          webhookId={webhookId}
          delivery={redelivering}
          onClose={() => setRedelivering(null)}
        />
      )}
    </div>
  );
}
