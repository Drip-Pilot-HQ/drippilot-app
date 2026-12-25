"use client";

import { AccessRestricted } from "@/components/branding/AccessRestricted";
import { Button } from "@/components/branding/Button";
import { useWorkspaceRole } from "@/lib/hooks/use-workspace-role";
import {
  selectActiveWorkspace,
  useAccountStore,
} from "@/store/client/useAccountStore";
import { useWorkspaceSettingsQuery } from "@/store/server/workspace-settings.queries";
import { DailyBriefSection } from "./DailyBriefSection";
import { NameSection } from "./NameSection";
import { QuietHoursSection } from "./QuietHoursSection";
import { TimezoneSection } from "./TimezoneSection";

/** Everything that counts for the whole workspace. A new setting is a new section. */
export function SettingsClient() {
  const { isOwnerOrAdmin } = useWorkspaceRole();
  const workspace = useAccountStore(selectActiveWorkspace);
  const {
    data: settings,
    isPending,
    refetch,
  } = useWorkspaceSettingsQuery(isOwnerOrAdmin);

  if (!isOwnerOrAdmin || !workspace) return <AccessRestricted />;

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="mb-1 text-3xl font-black tracking-tight text-slate-900">
          Settings
        </h1>
        <p className="font-medium text-slate-500">
          They count for everybody in this workspace
        </p>
      </div>

      <div
        key={workspace.id}
        className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        <NameSection workspace={workspace} />
        {settings && (
          <>
            <TimezoneSection settings={settings} />
            <QuietHoursSection settings={settings} />
            <DailyBriefSection settings={settings} />
          </>
        )}
        {isPending && (
          <div className="p-6">
            <span className="sr-only">Loading…</span>
            <div className="h-64 rounded-xl bg-slate-50 motion-safe:animate-pulse" />
          </div>
        )}
        {!isPending && !settings && (
          <div className="flex flex-wrap items-center justify-between gap-4 p-6">
            <p className="text-sm font-medium text-slate-600">
              The other settings could not be loaded.
            </p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
