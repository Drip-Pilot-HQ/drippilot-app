"use client";

import Link from "next/link";
import { AlertCircle } from "lucide-react";
import type { AccountStatus } from "@/config/billing.config";
import { useSubscriptionQuery } from "@/store/server/billing.queries";
import { useWorkspaceRole } from "@/lib/hooks/use-workspace-role";

/** In these states the API pauses all campaigns and refuses to start one. */
const REFUSED: AccountStatus[] = [
  "past_due",
  "suspended_dunning",
  "restricted_overage",
];

export function PaymentRefusedBanner() {
  const { isOwnerOrAdmin } = useWorkspaceRole();
  const { data: subscription } = useSubscriptionQuery(isOwnerOrAdmin);

  if (!subscription || !REFUSED.includes(subscription.accountStatus)) {
    return null;
  }

  return (
    <div
      role="status"
      className="flex flex-col gap-4 rounded-2xl border border-red-100 bg-red-50 p-4 sm:flex-row sm:items-center sm:px-5"
    >
      <AlertCircle
        className="hidden h-5 w-5 shrink-0 text-red-600 sm:block"
        aria-hidden="true"
      />
      <div className="flex-1">
        <p className="text-[15px] font-bold text-red-800">
          Your campaigns are paused because a payment was refused
        </p>
        <p className="text-sm font-medium text-red-700">
          Pay the open amount, then start each campaign again. Late messages go
          out one after the other, not all at once.
        </p>
      </div>
      <Link
        href="/dashboard/billings"
        className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-red-600 px-4 text-sm font-bold text-white transition-colors hover:bg-red-700"
      >
        Go to billing
      </Link>
    </div>
  );
}
