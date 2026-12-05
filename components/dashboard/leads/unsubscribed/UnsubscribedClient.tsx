"use client";

import { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Plus,
  Search,
  ShieldOff,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/branding/Button";
import { useWorkspaceRole } from "@/lib/hooks/use-workspace-role";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { cn } from "@/lib/utils";
import {
  downloadSuppressionsCsv,
  useSuppressionsQuery,
} from "@/store/server/suppression.queries";
import {
  SUPPRESSION_CHANNEL_LABELS,
  SUPPRESSION_SOURCE_LABELS,
  Suppression,
  SuppressionChannel,
  SuppressionFilters,
  SuppressionSource,
  SuppressionStatus,
} from "@/types/suppression";
import { AddSuppressionDialog } from "./AddSuppressionDialog";
import { RemoveSuppressionDialog } from "./RemoveSuppressionDialog";

const PAGE_SIZE = 25;
const selectClass =
  "h-10 px-3 rounded-xl bg-white border border-slate-200 shadow-sm text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary";

function displayName(s: Suppression): string {
  return [s.firstName, s.lastName].filter(Boolean).join(" ") || "—";
}

export function UnsubscribedClient() {
  const { isOwnerOrAdmin } = useWorkspaceRole();
  const [searchInput, setSearchInput] = useState("");
  const search = useDebounce(searchInput, 400);
  const [channel, setChannel] = useState<SuppressionChannel | "">("");
  const [source, setSource] = useState<SuppressionSource | "">("");
  const [status, setStatus] = useState<SuppressionStatus | "all">("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [removing, setRemoving] = useState<Suppression | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const filters: SuppressionFilters = {
    search,
    channel: channel || undefined,
    source: source || undefined,
    status,
    // Dates are picked as whole days and sent as UTC day boundaries.
    from: from ? `${from}T00:00:00Z` : undefined,
    to: to ? `${to}T23:59:59Z` : undefined,
  };
  const { data, isLoading, isError, isFetching } = useSuppressionsQuery(
    filters,
    page,
    PAGE_SIZE,
  );
  const resetPage = () => setPage(1);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await downloadSuppressionsCsv(filters);
    } catch {
      toast.error("Export failed. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      className="space-y-8 animate-in fade-in duration-500"
      data-testid="unsubscribed-page"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <Link
            href="/dashboard/leads"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-slate-700 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Leads
          </Link>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Unsubscribed contacts
          </h1>
          <p className="text-slate-500 font-medium mt-1">
            People who opted out. They are never messaged and can&apos;t be
            added again as leads in this workspace.
          </p>
        </div>
        {isOwnerOrAdmin && (
          <div className="flex items-center gap-3 w-full md:w-auto">
            <Button
              variant="outline"
              onClick={handleExport}
              disabled={isExporting}
              className="rounded-xl h-10 px-5 text-sm flex-1 md:flex-none"
            >
              {isExporting ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Download className="w-4 h-4 mr-2" />
              )}
              Export CSV
            </Button>
            <Button
              onClick={() => setIsAddOpen(true)}
              className="rounded-xl h-10 px-5 text-sm flex-1 md:flex-none"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add contact
            </Button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px] group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
          <input
            type="text"
            placeholder="Search name, phone or email..."
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              resetPage();
            }}
            className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium text-sm"
          />
        </div>
        <select
          aria-label="Status"
          className={selectClass}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as SuppressionStatus | "all");
            resetPage();
          }}
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="removed">Removed</option>
        </select>
        <select
          aria-label="Channel"
          className={selectClass}
          value={channel}
          onChange={(e) => {
            setChannel(e.target.value as SuppressionChannel | "");
            resetPage();
          }}
        >
          <option value="">All channels</option>
          {Object.entries(SUPPRESSION_CHANNEL_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select
          aria-label="Source"
          className={selectClass}
          value={source}
          onChange={(e) => {
            setSource(e.target.value as SuppressionSource | "");
            resetPage();
          }}
        >
          <option value="">All sources</option>
          {Object.entries(SUPPRESSION_SOURCE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <input
          aria-label="Opted out from"
          type="date"
          className={selectClass}
          value={from}
          onChange={(e) => {
            setFrom(e.target.value);
            resetPage();
          }}
        />
        <input
          aria-label="Opted out to"
          type="date"
          className={selectClass}
          value={to}
          onChange={(e) => {
            setTo(e.target.value);
            resetPage();
          }}
        />
      </div>

      {isLoading ? (
        <div
          className="flex items-center justify-center py-20 text-slate-400"
          data-testid="unsubscribed-loading"
        >
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      ) : isError ? (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-100 bg-rose-50 px-5 py-4 text-sm text-rose-600">
          <AlertCircle className="w-4 h-4" />
          Couldn&apos;t load unsubscribed contacts. Please refresh the page.
        </div>
      ) : !data || data.data.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center text-center py-20 rounded-3xl border border-dashed border-slate-200 bg-white"
          data-testid="unsubscribed-empty"
        >
          <ShieldOff className="w-10 h-10 text-slate-300 mb-3" />
          <p className="font-bold text-slate-700">No unsubscribed contacts</p>
          <p className="text-sm text-slate-400 mt-1 max-w-sm">
            When someone replies STOP or opts out, they appear here and are
            blocked from all messages.
          </p>
        </div>
      ) : (
        <>
          <div
            className={cn(
              "bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden transition-opacity",
              isFetching && "opacity-70",
            )}
          >
            <div className="relative overflow-x-auto custom-scrollbar">
              <table
                className="w-full text-sm"
                data-testid="unsubscribed-table"
              >
                <thead>
                  <tr className="text-left text-[11px] font-black uppercase tracking-wider text-slate-400 border-b border-slate-100">
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Channel</th>
                    <th className="px-4 py-3">Source</th>
                    <th className="px-4 py-3">Opted out</th>
                    <th className="px-4 py-3">Status</th>
                    {isOwnerOrAdmin && (
                      <th className="px-4 py-3">
                        <span className="sr-only">Actions</span>
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {data.data.map((s) => (
                    <tr
                      key={s.id}
                      className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50"
                      data-testid="unsubscribed-row"
                    >
                      <td className="px-4 py-3 font-bold text-slate-800 whitespace-nowrap">
                        {displayName(s)}
                      </td>
                      <td className="px-4 py-3 text-slate-600 whitespace-nowrap font-mono text-xs">
                        {s.phone ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {s.email ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                        {SUPPRESSION_CHANNEL_LABELS[s.channel]}
                      </td>
                      <td
                        className="px-4 py-3 text-slate-600 whitespace-nowrap"
                        title={
                          s.matchedKeyword
                            ? `Matched: "${s.matchedKeyword}"`
                            : undefined
                        }
                      >
                        {SUPPRESSION_SOURCE_LABELS[s.source]}
                      </td>
                      <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                        {format(new Date(s.optedOutAt), "d MMM yyyy, HH:mm")}
                      </td>
                      <td className="px-4 py-3">
                        {s.status === "active" ? (
                          <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-rose-50 text-rose-600 border border-rose-100">
                            Active
                          </span>
                        ) : (
                          <span
                            className="px-2 py-0.5 rounded-md text-xs font-bold bg-slate-100 text-slate-500 border border-slate-200"
                            title={
                              s.removalReason
                                ? `Removed: ${s.removalReason}`
                                : undefined
                            }
                          >
                            Removed
                          </span>
                        )}
                      </td>
                      {isOwnerOrAdmin && (
                        <td className="px-4 py-3 text-right">
                          {s.status === "active" && (
                            <button
                              onClick={() => setRemoving(s)}
                              className="text-xs font-bold text-slate-500 hover:text-rose-600 px-2 py-1 rounded-lg hover:bg-rose-50"
                            >
                              Remove
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-between px-2">
            <p className="text-sm text-slate-400 font-bold">
              Showing <span className="text-slate-900">{data.data.length}</span>{" "}
              of <span className="text-slate-900">{data.pagination.total}</span>
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                disabled={!data.pagination.hasPrev}
                onClick={() => setPage((p) => p - 1)}
                className="w-8 h-8 p-0 rounded-lg"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="px-3 py-1.5 rounded-lg bg-primary/10 text-primary font-black text-xs">
                {data.pagination.page}
              </span>
              <Button
                variant="outline"
                disabled={!data.pagination.hasNext}
                onClick={() => setPage((p) => p + 1)}
                className="w-8 h-8 p-0 rounded-lg"
                aria-label="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </>
      )}

      {isAddOpen && (
        <AddSuppressionDialog onClose={() => setIsAddOpen(false)} />
      )}
      {removing && (
        <RemoveSuppressionDialog
          suppression={removing}
          onClose={() => setRemoving(null)}
        />
      )}
    </div>
  );
}
