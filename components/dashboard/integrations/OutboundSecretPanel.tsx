"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { useConfirm } from "@/components/branding/ConfirmProvider";
import {
  useRegenerateOutboundSecretMutation,
  useRevealOutboundSecretMutation,
} from "@/store/server/outbound-webhook.queries";

interface OutboundSecretPanelProps {
  webhookId: string;
  /** Pre-filled right after creation so the user can copy it straight away. */
  initialSecret?: string | null;
}

const MASK = "whsec_••••••••••••••••••••••••••••••••";

export function OutboundSecretPanel({
  webhookId,
  initialSecret = null,
}: OutboundSecretPanelProps) {
  const [secret, setSecret] = useState<string | null>(initialSecret);
  const [visible, setVisible] = useState(Boolean(initialSecret));
  const [copied, setCopied] = useState(false);
  const reveal = useRevealOutboundSecretMutation();
  const regenerate = useRegenerateOutboundSecretMutation();
  const confirm = useConfirm();

  const ensureSecret = async (): Promise<string> => {
    if (secret) return secret;
    const value = await reveal.mutateAsync(webhookId);
    setSecret(value);
    return value;
  };

  const handleToggleReveal = async () => {
    if (visible) return setVisible(false);
    await ensureSecret();
    setVisible(true);
  };

  const handleCopy = async () => {
    const value = await ensureSecret();
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRegenerate = async () => {
    const ok = await confirm({
      title: "Regenerate signing secret",
      description:
        "The current secret stops working immediately. Deliveries will be signed with the new secret, so update your receiver before the next event.",
      confirmLabel: "Regenerate",
      variant: "danger",
    });
    if (!ok) return;
    const value = await regenerate.mutateAsync(webhookId);
    setSecret(value);
    setVisible(true);
  };

  const busy = reveal.isPending || regenerate.isPending;

  return (
    <div className="space-y-2" data-testid="outbound-secret-panel">
      <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
        <KeyRound className="w-4 h-4 text-slate-400" />
        Signing secret
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
        <code
          className="flex-1 min-w-0 truncate rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-xs text-slate-700"
          data-testid="outbound-secret-value"
        >
          {visible && secret ? secret : MASK}
        </code>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleToggleReveal}
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50"
          >
            {reveal.isPending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : visible ? (
              <EyeOff className="w-3.5 h-3.5" />
            ) : (
              <Eye className="w-3.5 h-3.5" />
            )}
            {visible ? "Hide" : "Reveal"}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            {copied ? "Copied" : "Copy"}
          </button>
          <button
            type="button"
            onClick={handleRegenerate}
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50"
          >
            {regenerate.isPending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            Regenerate
          </button>
        </div>
      </div>
      <p className="text-xs text-slate-400">
        Use it to verify the X-DripPilot-Signature header on every request. Keep
        it private.
      </p>
    </div>
  );
}
