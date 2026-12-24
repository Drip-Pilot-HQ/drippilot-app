"use client";

import { useState } from "react";
import { Plus, Rocket, Sparkles } from "lucide-react";
import Link from "next/link";
import { useCampaignsQuery } from "@/store/server/campaign.queries";
import { useWorkspaceRole } from "@/lib/hooks/use-workspace-role";
import { CampaignListSkeleton } from "./CampaignSkeleton";
import { CampaignCard } from "./CampaignCard";
import { CreateCampaignDialog } from "./CreateCampaignDialog";
import { CampaignsSearch } from "./CampaignsSearch";
import { CampaignsFilters } from "./CampaignsFilters";
import { PaymentRefusedBanner } from "./PaymentRefusedBanner";
import { QuietHoursCard } from "./quiet-hours/QuietHoursCard";
import { Campaign, CampaignStatus } from "@/types/campaign";
import { Button } from "@/components/branding/Button";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { useViewMode } from "@/lib/hooks/use-view-mode";

export function CampaignsClient() {
  const { isOwnerOrAdmin } = useWorkspaceRole();
  const { isPersonal } = useViewMode();
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 500);
  const [selectedStatuses, setSelectedStatuses] = useState<CampaignStatus[]>(
    [],
  );
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);

  const { data: campaigns, isLoading } = useCampaignsQuery({
    ...(debouncedSearch ? { search: debouncedSearch } : { search: "" }),
    ...(selectedStatuses.length > 0 ? { status: selectedStatuses } : {}),
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const toggleStatusFilter = (status: CampaignStatus) => {
    setSelectedStatuses((prev: CampaignStatus[]) =>
      prev.includes(status)
        ? prev.filter((s: CampaignStatus) => s !== status)
        : [...prev, status],
    );
  };

  const handleEdit = (campaign: Campaign) => {
    setEditingCampaign(campaign);
    setIsCreateOpen(true);
  };

  const closeDialog = () => {
    setIsCreateOpen(false);
    setEditingCampaign(null);
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
              Campaigns
            </h1>
          </div>
          <p className="text-slate-500 font-medium">
            Manage and automate your drip sequences
          </p>
        </div>

        <div className="flex flex-row gap-3 w-full md:w-auto">
          <Link
            href={`/dashboard/ai-lab`}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 h-10 px-5 rounded-xl bg-linear-to-r from-indigo-50 to-purple-50 hover:from-indigo-100 hover:to-purple-100 border border-indigo-100 text-indigo-700 text-sm font-bold shadow-sm transition-all"
          >
            <Sparkles className="w-4 h-4" />
            <span className="whitespace-nowrap">AI Generator</span>
          </Link>
          <Button
            onClick={() => setIsCreateOpen(true)}
            data-onboarding="new-campaign-btn"
            className="rounded-xl h-10 px-5 shadow-md shadow-primary/10 text-sm w-full flex-1"
          >
            <div className="flex items-center gap-2 justify-center">
              <Plus className="w-4 h-4" />
              <span className="font-bold whitespace-nowrap">New Campaign</span>
            </div>
          </Button>
        </div>
      </div>

      <div className="space-y-5">
        <PaymentRefusedBanner />
        <QuietHoursCard />

        {/* Filters and Search */}
        <div className="flex flex-row gap-4">
          <CampaignsSearch
            value={searchInput}
            onChange={(val) => setSearchInput(val)}
          />
          <CampaignsFilters
            selectedStatuses={selectedStatuses}
            onToggleStatus={toggleStatusFilter}
            onClearAll={() => setSelectedStatuses([])}
          />
        </div>
      </div>

      {/* Campaigns Content */}
      <div className="space-y-6">
        {isLoading ? (
          <CampaignListSkeleton />
        ) : campaigns && campaigns.length > 0 ? (
          <>
            <div className="flex items-center px-4">
              <p className="text-sm text-slate-400 font-bold">
                Showing{" "}
                <span className="text-slate-900">{campaigns.length}</span>{" "}
                {isOwnerOrAdmin ? "campaigns" : "your campaigns"}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {campaigns.map((campaign: Campaign) => (
                <CampaignCard
                  key={campaign.id}
                  campaign={campaign}
                  onEdit={handleEdit}
                  isOwnerOrAdmin={isOwnerOrAdmin}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 px-6 text-center bg-white border border-slate-100 rounded-[40px] shadow-sm">
            <div className="w-20 h-20 rounded-3xl bg-slate-50 flex items-center justify-center mb-6 text-slate-300">
              <Rocket className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-2">
              No campaigns found
            </h2>
            <p className="text-slate-500 max-w-sm mb-8 font-medium">
              {isPersonal
                ? "No campaigns assigned to you yet. Create your own or ask an admin to assign one."
                : "You haven't created any campaigns yet. Launch your first one to start driving results."}
            </p>
            <Button
              onClick={() => setIsCreateOpen(true)}
              className="rounded-xl px-8 h-12 shadow-lg shadow-primary/20"
            >
              <Plus className="w-5 h-5 mr-2" />
              First Campaign
            </Button>
          </div>
        )}
      </div>

      {isCreateOpen && (
        <CreateCampaignDialog
          onClose={closeDialog}
          editCampaign={editingCampaign}
        />
      )}
    </div>
  );
}
