"use client";

import { CheckSquare, Users, Loader2 } from "lucide-react";
import { Button } from "@/components/branding/Button";
import { useWorkspaceRole } from "@/lib/hooks/use-workspace-role";

interface EnrollLeadsFooterProps {
  selectedIdsCount: number;
  isMutating: boolean;
  isEnrollingSelected: boolean;
  isEnrollingAll: boolean;
  onEnrollSelected: () => void;
  onEnrollAll: () => void;
}

export function EnrollLeadsFooter({
  selectedIdsCount,
  isMutating,
  isEnrollingSelected,
  isEnrollingAll,
  onEnrollSelected,
  onEnrollAll,
}: EnrollLeadsFooterProps) {
  const { isMember } = useWorkspaceRole();

  return (
    <div className="px-6 py-4 border-t border-slate-100 space-y-3 shrink-0">
      <Button
        disabled={selectedIdsCount === 0 || isMutating}
        onClick={onEnrollSelected}
        className="w-full rounded-xl h-11"
      >
        {isEnrollingSelected ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <>
            <CheckSquare className="w-4 h-4 mr-2" />
            Enroll Selected ({selectedIdsCount})
          </>
        )}
      </Button>
      <Button
        variant="outline"
        disabled={isMutating}
        onClick={onEnrollAll}
        className="w-full rounded-xl h-11"
      >
        {isEnrollingAll ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <>
            <Users className="w-4 h-4 mr-2" />
            {isMember ? "Enroll All Your Leads" : "Enroll All Workspace Leads"}
          </>
        )}
      </Button>
    </div>
  );
}
