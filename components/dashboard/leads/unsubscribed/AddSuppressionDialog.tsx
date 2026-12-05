"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/branding/Button";
import { useCreateSuppressionMutation } from "@/store/server/suppression.queries";
import { SuppressionDialogShell, inputClass } from "./SuppressionDialogShell";

interface AddSuppressionDialogProps {
  onClose: () => void;
}

export function AddSuppressionDialog({ onClose }: AddSuppressionDialogProps) {
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const createMutation = useCreateSuppressionMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim() && !email.trim()) {
      setError("Enter a phone number or an email address");
      return;
    }
    setError(null);
    try {
      const result = await createMutation.mutateAsync({
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
        firstName: firstName.trim() || undefined,
        lastName: lastName.trim() || undefined,
      });
      toast.success(
        result.created
          ? "Contact added to the unsubscribed list"
          : "This contact was already unsubscribed",
      );
      onClose();
    } catch {
      // The API error is shown by the global toast handler.
    }
  };

  return (
    <SuppressionDialogShell
      title="Add unsubscribed contact"
      subtitle="For opt-outs received by phone, in person or another channel. They won't be messaged or re-added."
      onClose={onClose}
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-4"
        data-testid="add-suppression-form"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            className={inputClass}
            placeholder="Phone (e.g. +1 555 555 0123)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            aria-label="Phone"
          />
          <input
            className={inputClass}
            placeholder="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-label="Email"
          />
          <input
            className={inputClass}
            placeholder="First name (optional)"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            aria-label="First name"
          />
          <input
            className={inputClass}
            placeholder="Last name (optional)"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            aria-label="Last name"
          />
        </div>
        {error && <p className="text-xs text-rose-500">{error}</p>}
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
            disabled={createMutation.isPending}
            className="flex-1 rounded-xl h-11"
          >
            {createMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              "Add contact"
            )}
          </Button>
        </div>
      </form>
    </SuppressionDialogShell>
  );
}
