"use client";

import { CalendarClock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/branding/Button";
import { useTakeBackPlanChangeMutation } from "@/store/server/billing.queries";
import type { ScheduledChange, SubscriptionStatus } from "@/types/billings";
import { formatDate, planLabel } from "./plan-change";

interface ScheduledChangeNoticeProps {
  subscription: SubscriptionStatus;
  change: ScheduledChange;
}

export function ScheduledChangeNotice({
  subscription,
  change,
}: ScheduledChangeNoticeProps) {
  const takeBack = useTakeBackPlanChangeMutation();
  const current = planLabel(subscription.planId, subscription.billingInterval);

  const handleKeep = () =>
    takeBack.mutate(undefined, {
      onSuccess: () => toast.success(`You keep ${current}.`),
    });

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-orange-50 border border-orange-100 rounded-2xl p-4">
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <CalendarClock
          aria-hidden="true"
          className="w-4 h-4 text-orange-600 shrink-0 mt-0.5"
        />
        <div>
          <p className="text-sm font-bold text-orange-800">
            {planLabel(change.planId, change.billingInterval)} starts on{" "}
            {formatDate(change.startsAt)}
          </p>
          <p className="text-xs text-orange-700 font-medium mt-0.5">
            Until then you keep {current}. Credits you have left stay yours.
          </p>
        </div>
      </div>
      <Button
        variant="outline"
        onClick={handleKeep}
        isLoading={takeBack.isPending}
        className="rounded-xl h-11 px-5 font-bold text-sm shrink-0"
      >
        Keep {current}
      </Button>
    </div>
  );
}
