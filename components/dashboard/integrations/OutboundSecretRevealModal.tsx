"use client";

import { useState } from "react";
import { X, Copy, Check, ShieldCheck, Send } from "lucide-react";
import { Button } from "@/components/branding/Button";

interface OutboundSecretRevealModalProps {
  isOpen: boolean;
  onClose: () => void;
  secret: string;
  webhookName: string;
  webhookUrl: string;
}

/** Mirrors SecretRevealModal. Unlike inbound secrets, owners/admins can reveal this one again later. */
export function OutboundSecretRevealModal({
  isOpen,
  onClose,
  secret,
  webhookName,
  webhookUrl,
}: OutboundSecretRevealModalProps) {
  const [copiedSecret, setCopiedSecret] = useState(false);

  if (!isOpen) return null;

  const copySecret = async () => {
    await navigator.clipboard.writeText(secret);
    setCopiedSecret(true);
    setTimeout(() => setCopiedSecret(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Outbound webhook created"
    >
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300" />

      <div className="relative w-full sm:max-w-lg bg-white rounded-t-[28px] sm:rounded-[40px] shadow-2xl flex flex-col max-h-[92dvh] sm:max-h-[95vh] animate-in slide-in-from-bottom-4 duration-300">
        <div className="sm:hidden flex justify-center pt-3 pb-2 shrink-0">
          <div className="w-10 h-1 rounded-full bg-slate-200" />
        </div>
        <div className="overflow-y-auto flex-1 p-5 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-black text-slate-900">
                  Webhook Ready!
                </h2>
                <p className="text-slate-500 text-sm font-medium mt-0.5">
                  Signing secret for{" "}
                  <span className="font-bold text-slate-700">
                    {webhookName}
                  </span>
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5 text-slate-400" />
            </button>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3 bg-sky-50 border border-sky-200 rounded-2xl px-4 py-3">
              <span className="text-lg leading-none mt-0.5">🔐</span>
              <p className="text-sm text-sky-800 font-medium leading-relaxed">
                Use this secret to verify that requests really come from Drip
                Pilot. Keep it private. Owners and admins can reveal or
                regenerate it later from the webhook&apos;s settings.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Send className="w-3.5 h-3.5 text-slate-400" />
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">
                  Sending to
                </p>
                <span className="ml-auto text-xs font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-lg">
                  POST
                </span>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3">
                <code className="text-sm text-slate-600 font-mono block truncate">
                  {webhookUrl}
                </code>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">
                  Signing Secret
                </p>
                <span className="ml-auto text-xs text-slate-400 font-medium">
                  Verify header:{" "}
                  <code className="text-slate-500 font-mono bg-slate-100 px-1.5 py-0.5 rounded-lg">
                    X-DripPilot-Signature
                  </code>
                </span>
              </div>
              <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3.5">
                <code
                  className="text-sm text-emerald-400 font-mono flex-1 break-all leading-relaxed"
                  data-testid="outbound-created-secret"
                >
                  {secret}
                </code>
                <button
                  onClick={copySecret}
                  className="shrink-0 p-2 rounded-xl hover:bg-slate-700 transition-all text-slate-400"
                  title="Copy secret"
                >
                  {copiedSecret ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              onClick={onClose}
              className="w-full rounded-xl h-12 text-sm font-bold"
            >
              Done
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
