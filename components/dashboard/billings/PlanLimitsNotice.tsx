import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import type { PlanLimitViolation } from "@/types/billings";

interface PlanLimitsNoticeProps {
  planName: string;
  violations: PlanLimitViolation[];
}

const RESOURCES: Record<string, { label: string; href: string }> = {
  phone_numbers: { label: "Phone numbers", href: "/dashboard/assets" },
  email_aliases: { label: "Email addresses", href: "/dashboard/assets" },
  team_members: {
    label: "Members, open invites included",
    href: "/dashboard/members",
  },
  kb_docs: {
    label: "Knowledge base documents",
    href: "/dashboard/knowledge-base",
  },
};

/** Why a smaller plan is not possible yet, and what to remove. */
export function PlanLimitsNotice({
  planName,
  violations,
}: PlanLimitsNoticeProps) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 bg-amber-50 border border-amber-100 rounded-2xl p-4"
    >
      <AlertTriangle
        aria-hidden="true"
        className="w-4 h-4 text-amber-600 shrink-0 mt-0.5"
      />
      <div className="min-w-0">
        <p className="text-sm font-bold text-amber-800">
          Your plan has not changed. You have more than {planName} allows
        </p>
        <p className="text-xs text-amber-800 font-medium mt-0.5">
          Remove these first, then choose {planName} again.
        </p>
        <ul className="mt-2 space-y-1">
          {violations.map(({ resource, current, newLimit }) => (
            <li key={resource} className="text-sm text-amber-900">
              <Link
                href={RESOURCES[resource]?.href ?? "/dashboard/settings"}
                className="font-bold underline underline-offset-2 rounded focus-visible:outline-2 focus-visible:outline-amber-600"
              >
                {RESOURCES[resource]?.label ?? resource}
              </Link>
              : you have {current}, {planName} allows {newLimit}. Remove{" "}
              {current - newLimit}.
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
