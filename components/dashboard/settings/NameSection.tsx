"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useUpdateWorkspaceMutation } from "@/store/server/account.queries";
import type { Workspace } from "@/types/account";
import { SettingsSection } from "./SettingsSection";

/** The API refuses less. */
const MIN_LENGTH = 3;

export function NameSection({ workspace }: { workspace: Workspace }) {
  const updateMutation = useUpdateWorkspaceMutation();
  const [input, setInput] = useState(workspace.name);
  const name = input.trim();
  const isTooShort = name.length < MIN_LENGTH;

  return (
    <SettingsSection
      id="workspace-name"
      title="Workspace name"
      description="Your team sees it in the menu, and new members in their invite."
      save={{
        label: "Save name",
        canSave: !isTooShort && name !== workspace.name,
        isSaving: updateMutation.isPending,
        onSave: async () => {
          await updateMutation.mutateAsync({ id: workspace.id, dto: { name } });
          toast.success("Workspace name saved");
        },
      }}
    >
      <div className="space-y-1.5">
        <input
          type="text"
          name="workspace-name"
          autoComplete="off"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          aria-labelledby="workspace-name-title"
          aria-describedby="workspace-name-description workspace-name-error"
          aria-invalid={isTooShort}
          className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-base font-medium text-slate-900 aria-invalid:border-red-400 sm:text-sm"
        />
        <p
          id="workspace-name-error"
          role="alert"
          className="text-sm font-medium text-red-600 empty:hidden"
        >
          {isTooShort && `Use at least ${MIN_LENGTH} characters.`}
        </p>
      </div>
    </SettingsSection>
  );
}
