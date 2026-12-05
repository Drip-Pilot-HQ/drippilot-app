"use client";

import { useState } from "react";
import { Loader2, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/branding/Button";
import { useAcknowledgmentsQuery } from "@/store/server/consent.queries";
import { AcknowledgmentKind } from "@/types/consent";
import { AcknowledgmentText } from "./AcknowledgmentText";

interface AcknowledgmentModalProps {
  kind: AcknowledgmentKind;
  /** Optional context line, e.g. the lead source or webhook name. */
  subject?: string;
  onAccept: (version: string) => Promise<unknown>;
  onClose: () => void;
}

/** Shows the exact current acknowledgment text; accepting records it (version + hash) on the backend. */
export function AcknowledgmentModal({
  kind,
  subject,
  onAccept,
  onClose,
}: AcknowledgmentModalProps) {
  const { data: acknowledgments, isLoading } = useAcknowledgmentsQuery();
  const acknowledgment = acknowledgments?.[kind];
  const [checked, setChecked] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleAccept = async () => {
    if (!acknowledgment || !checked) return;
    setIsSaving(true);
    try {
      await onAccept(acknowledgment.version);
      toast.success("Acknowledgment recorded");
      onClose();
    } catch {
      // The API error is shown by the global toast handler.
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      data-testid="acknowledgment-modal"
    >
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg bg-white rounded-[28px] shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="px-6 pt-6 pb-4 border-b border-slate-50 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900">
                {acknowledgment?.title ?? "Acknowledgment"}
              </h2>
              {subject && (
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  {subject}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 space-y-5">
          {isLoading || !acknowledgment ? (
            <div className="flex justify-center py-6 text-slate-400">
              <Loader2 className="w-5 h-5 animate-spin" />
            </div>
          ) : (
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => setChecked(e.target.checked)}
                className="w-5 h-5 mt-0.5 rounded-md accent-primary cursor-pointer shrink-0"
              />
              <AcknowledgmentText
                text={acknowledgment.text}
                className="text-sm text-slate-600 leading-relaxed"
              />
            </label>
          )}
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 rounded-xl h-11"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleAccept}
              disabled={!checked || !acknowledgment || isSaving}
              className="flex-1 rounded-xl h-11"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Accept"
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
