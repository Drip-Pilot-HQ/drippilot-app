"use client";

import { useState } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/branding/Button";
import { useRemoveSuppressionMutation } from "@/store/server/suppression.queries";
import { Suppression } from "@/types/suppression";
import { SuppressionDialogShell } from "./SuppressionDialogShell";

interface RemoveSuppressionDialogProps {
  suppression: Suppression;
  onClose: () => void;
}

const MIN_REASON_LENGTH = 3;

export function RemoveSuppressionDialog({
  suppression,
  onClose,
}: RemoveSuppressionDialogProps) {
  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const removeMutation = useRemoveSuppressionMutation();
  const contact = suppression.email ?? suppression.phone ?? "this contact";
  const canSubmit =
    reason.trim().length >= MIN_REASON_LENGTH &&
    confirmed &&
    !removeMutation.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    try {
      await removeMutation.mutateAsync({
        id: suppression.id,
        reason: reason.trim(),
      });
      toast.success("Contact removed from the unsubscribed list");
      onClose();
    } catch {
      // The API error is shown by the global toast handler.
    }
  };

  return (
    <SuppressionDialogShell
      title="Remove from unsubscribed list"
      subtitle={contact}
      onClose={onClose}
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-4"
        data-testid="remove-suppression-form"
      >
        <div className="flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>
            Only do this if the contact has given new consent to be contacted.
            The record is kept with your reason.
          </span>
        </div>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-slate-700">Reason</span>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={500}
            rows={3}
            placeholder="e.g. Contact re-subscribed in writing on 3 Dec 2026"
            className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm text-slate-900 placeholder:text-slate-400"
          />
        </label>
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            className="w-5 h-5 mt-0.5 rounded-md accent-primary cursor-pointer shrink-0"
          />
          <span className="text-sm text-slate-700">
            I confirm this contact has given new consent to receive messages.
          </span>
        </label>
        <div className="flex gap-3 pt-2">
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
            {removeMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              "Remove"
            )}
          </Button>
        </div>
      </form>
    </SuppressionDialogShell>
  );
}
