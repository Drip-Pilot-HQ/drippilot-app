"use client";

import { useState } from "react";
import { AxiosError } from "axios";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/branding/Button";
import { cn } from "@/lib/utils";
import { useAcknowledgmentsQuery } from "@/store/server/consent.queries";
import {
  SUBSCRIBABLE_STATUSES,
  SubscribableStatus,
} from "@/types/outbound-webhook";

const STATUS_STYLES: Record<SubscribableStatus, string> = {
  hot: "border-rose-200 bg-rose-50 text-rose-700",
  warm: "border-amber-200 bg-amber-50 text-amber-700",
  cold: "border-sky-200 bg-sky-50 text-sky-700",
  converted: "border-emerald-200 bg-emerald-50 text-emerald-700",
};

export interface OutboundWebhookFormValues {
  name: string;
  url: string;
  statusFilter: SubscribableStatus[];
  /** Set on create: version of the Integration Responsibility Confirmation the user ticked. */
  acknowledgmentVersion?: string;
}

interface OutboundWebhookFormProps {
  initialValues?: OutboundWebhookFormValues;
  /** Create only: show the required Integration Responsibility Confirmation. */
  requireAcknowledgment?: boolean;
  isSubmitting: boolean;
  submitLabel: string;
  onCancel: () => void;
  onSubmit: (values: OutboundWebhookFormValues) => Promise<void>;
}

/** Client-side checks mirror the server's basic rules; the server remains the authority (DNS, private networks). */
export function validateWebhookUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return "URL is required";
  if (trimmed.length > 2048) return "URL must be at most 2048 characters";
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return "Enter a full URL, e.g. https://hooks.zapier.com/…";
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:")
    return "URL must start with https://";
  if (parsed.username || parsed.password)
    return "URL must not contain a username or password";
  return null;
}

export function readServerError(error: unknown): string | null {
  if (!(error instanceof AxiosError)) return null;
  const message = (
    error.response?.data as { message?: string | string[] } | undefined
  )?.message;
  if (Array.isArray(message)) return message.join(". ");
  return message ?? null;
}

export function OutboundWebhookForm({
  initialValues,
  requireAcknowledgment = false,
  isSubmitting,
  submitLabel,
  onCancel,
  onSubmit,
}: OutboundWebhookFormProps) {
  const [name, setName] = useState(initialValues?.name ?? "");
  const [url, setUrl] = useState(initialValues?.url ?? "");
  const [statusFilter, setStatusFilter] = useState<SubscribableStatus[]>(
    initialValues?.statusFilter ?? ["hot"],
  );
  const [touched, setTouched] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [acknowledged, setAcknowledged] = useState(false);
  const { data: acknowledgments } = useAcknowledgmentsQuery();
  const integrationAcknowledgment = acknowledgments?.outbound_webhook_ack;

  const urlError = validateWebhookUrl(url);
  const nameError = name.trim() ? null : "Name is required";
  const filterError =
    statusFilter.length > 0 ? null : "Select at least one status";
  const acknowledgmentError =
    requireAcknowledgment && !(acknowledged && integrationAcknowledgment)
      ? "Accept the Integration Responsibility Confirmation"
      : null;
  const isValid =
    !urlError && !nameError && !filterError && !acknowledgmentError;

  const toggleStatus = (status: SubscribableStatus) => {
    setStatusFilter((current) =>
      current.includes(status)
        ? current.filter((s) => s !== status)
        : [...current, status],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setServerError(null);
    if (!isValid) return;
    try {
      await onSubmit({
        name: name.trim(),
        url: url.trim(),
        statusFilter,
        acknowledgmentVersion: requireAcknowledgment
          ? integrationAcknowledgment?.version
          : undefined,
      });
    } catch (error) {
      setServerError(
        readServerError(error) ??
          "Could not save the webhook. Please try again.",
      );
    }
  };

  const inputClass =
    "w-full h-12 px-4 rounded-xl bg-white border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm text-slate-900 placeholder:text-slate-400";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6"
      data-testid="outbound-webhook-form"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label
            htmlFor="outbound-name"
            className="text-sm font-medium text-slate-700"
          >
            Name
          </label>
          <input
            id="outbound-name"
            value={name}
            maxLength={100}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Zapier — hot leads"
            className={cn(
              inputClass,
              touched && nameError ? "border-rose-300" : "border-slate-200",
            )}
          />
          {touched && nameError && (
            <p className="text-xs text-rose-500">{nameError}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="outbound-url"
            className="text-sm font-medium text-slate-700"
          >
            Endpoint URL
          </label>
          <input
            id="outbound-url"
            value={url}
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://hooks.zapier.com/hooks/catch/…"
            className={cn(
              inputClass,
              "font-mono",
              touched && urlError ? "border-rose-300" : "border-slate-200",
            )}
          />
          {touched && urlError ? (
            <p className="text-xs text-rose-500">{urlError}</p>
          ) : (
            <p className="text-xs text-slate-400">
              We send a signed POST request here whenever a lead&apos;s status
              changes.
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <div>
          <span className="text-sm font-medium text-slate-700">
            Send when the AI marks a lead as
          </span>
          <p className="text-xs text-slate-400 mt-1">
            Pick at least one. Unsubscribed leads are never sent.
          </p>
        </div>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Lead statuses"
        >
          {SUBSCRIBABLE_STATUSES.map(({ value, label }) => {
            const checked = statusFilter.includes(value);
            return (
              <label
                key={value}
                className={cn(
                  "relative inline-flex items-center gap-2 px-3.5 h-9 rounded-xl border text-sm font-medium cursor-pointer select-none transition-colors",
                  checked
                    ? STATUS_STYLES[value]
                    : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50",
                )}
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={checked}
                  onChange={() => toggleStatus(value)}
                  aria-label={label}
                />
                <span
                  className={cn(
                    "w-4 h-4 rounded-md border flex items-center justify-center",
                    checked
                      ? "border-current bg-current/10"
                      : "border-slate-300",
                  )}
                >
                  {checked && <Check className="w-3 h-3" />}
                </span>
                {label}
              </label>
            );
          })}
        </div>
        {touched && filterError && (
          <p className="text-xs text-rose-500">{filterError}</p>
        )}
      </div>

      {requireAcknowledgment && (
        <div
          className="space-y-2 p-4 sm:p-5 border border-orange-100 rounded-2xl bg-orange-50/30"
          data-testid="integration-acknowledgment"
        >
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
              disabled={!integrationAcknowledgment}
              className="w-5 h-5 rounded-md accent-primary cursor-pointer mt-0.5 shrink-0"
              aria-describedby="integration-acknowledgment-text"
            />
            <span className="space-y-1">
              <span className="block text-sm font-black text-slate-800">
                {integrationAcknowledgment?.title ??
                  "Integration Responsibility Confirmation"}
              </span>
              <span
                id="integration-acknowledgment-text"
                className="block text-[11px] text-slate-500 font-medium leading-normal"
              >
                {integrationAcknowledgment?.text ?? "Loading…"}
              </span>
            </span>
          </label>
          <p className="text-[11px] text-slate-400 pl-8">
            Final acknowledgment language subject to legal approval.
          </p>
          {touched && acknowledgmentError && (
            <p className="text-xs text-rose-500">{acknowledgmentError}</p>
          )}
        </div>
      )}

      {serverError && (
        <div
          className="flex items-start gap-2 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-600"
          role="alert"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="w-full sm:w-auto rounded-xl h-11 sm:h-10 px-5 text-sm"
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting || (touched && !isValid)}
          className="w-full sm:w-auto rounded-xl h-11 sm:h-10 px-5 text-sm"
        >
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            submitLabel
          )}
        </Button>
      </div>
    </form>
  );
}

export const STATUS_CHIP_STYLES = STATUS_STYLES;
