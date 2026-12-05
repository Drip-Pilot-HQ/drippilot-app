"use client";

import { useState } from "react";
import { ShieldAlert } from "lucide-react";
import { useWorkspaceRole } from "@/lib/hooks/use-workspace-role";
import {
  useAcceptApiAcknowledgmentMutation,
  useConsentStatusQuery,
} from "@/store/server/consent.queries";
import { useLeadSourcesQuery } from "@/store/server/lead-source.queries";
import { AcknowledgmentModal } from "./AcknowledgmentModal";

/**
 * Persistent reminder for owners/admins while the API lead consent acknowledgment, or any
 * lead source's acknowledgment, is missing. Leads still arrive meanwhile (consent source "none")
 * unless the backend runs in enforce mode.
 */
export function ConsentBanner() {
  const { isOwnerOrAdmin } = useWorkspaceRole();
  const { data: status } = useConsentStatusQuery(isOwnerOrAdmin);
  const { data: sources = [] } = useLeadSourcesQuery();
  const acceptApi = useAcceptApiAcknowledgmentMutation();
  const [isApiModalOpen, setIsApiModalOpen] = useState(false);

  if (!isOwnerOrAdmin || !status) return null;
  const sourcesMissing = sources.filter((s) => !s.consentAcknowledgment);
  const apiMissing = !status.apiStandingAcknowledgment;
  if (!apiMissing && sourcesMissing.length === 0) return null;

  return (
    <div
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4"
      data-testid="consent-banner"
    >
      <div className="flex items-start gap-3 text-sm text-amber-900">
        <ShieldAlert className="w-5 h-5 mt-0.5 shrink-0 text-amber-600" />
        <div className="space-y-0.5">
          <p className="font-bold">
            Accept the consent acknowledgment for your API / lead sources
          </p>
          <p className="text-xs text-amber-800">
            {apiMissing &&
              "Leads added through the API have no consent record. "}
            {sourcesMissing.length > 0 &&
              `${sourcesMissing.length} lead source${sourcesMissing.length === 1 ? "" : "s"} ${sourcesMissing.length === 1 ? "has" : "have"} no consent acknowledgment (accept it on the source below in Integrations).`}
            {status.enforcement === "enforce" &&
              " Until then, those leads are rejected."}
          </p>
        </div>
      </div>
      {apiMissing && (
        <button
          type="button"
          onClick={() => setIsApiModalOpen(true)}
          className="shrink-0 rounded-xl h-9 px-4 text-xs font-bold bg-white border border-amber-200 text-amber-900 hover:bg-amber-100"
        >
          Review API acknowledgment
        </button>
      )}
      {isApiModalOpen && (
        <AcknowledgmentModal
          kind="lead_api_standing"
          subject="Applies to every lead added with a personal access token in this workspace"
          onAccept={(version) => acceptApi.mutateAsync(version)}
          onClose={() => setIsApiModalOpen(false)}
        />
      )}
    </div>
  );
}
