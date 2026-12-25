"use client";

import { useState } from "react";
import { Briefcase, Plus } from "lucide-react";
import { Button } from "@/components/branding/Button";
import { Modal } from "@/components/branding/Modal";
import { TimezoneSelect } from "@/components/common/TimezoneSelect";
import { useDefaultTimezone } from "@/lib/hooks/use-default-timezone";
import { useCreateWorkspaceMutation } from "@/store/server/account.queries";

const FORM_ID = "workspace-form";

export function CreateWorkspaceDialog() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        variant="primary"
        size="md"
        className="gap-2 shrink-0 mx-auto md:mx-0 rounded-xl"
        onClick={() => setIsOpen(true)}
      >
        <Plus className="w-5 h-5" aria-hidden="true" />
        <span>Create Workspace</span>
      </Button>
      {isOpen && <WorkspaceForm onClose={() => setIsOpen(false)} />}
    </>
  );
}

function WorkspaceForm({ onClose }: { onClose: () => void }) {
  const createMutation = useCreateWorkspaceMutation();
  const browserTimezone = useDefaultTimezone();
  const [input, setInput] = useState("");
  const [chosenTimezone, setChosenTimezone] = useState("");
  const name = input.trim();
  const timezone = chosenTimezone || browserTimezone;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!name || !timezone) return;
    try {
      await createMutation.mutateAsync({ name, timezone });
      onClose();
    } catch {
      // The API client shows the reason.
    }
  };

  return (
    <Modal
      title="New workspace"
      description="You will be its owner, and can invite people later"
      icon={Briefcase}
      onClose={onClose}
      footer={
        <>
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1 rounded-xl h-12 text-sm"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form={FORM_ID}
            isLoading={createMutation.isPending}
            className="flex-2 rounded-xl h-12 text-sm"
          >
            {createMutation.isPending ? "Creating…" : "Create workspace"}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <label
            htmlFor="new-workspace-name"
            className="text-sm font-semibold text-slate-700"
          >
            Name <Required />
          </label>
          <input
            id="new-workspace-name"
            name="workspace-name"
            type="text"
            required
            minLength={3}
            autoComplete="off"
            placeholder="e.g. Acme Homes"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-base font-medium text-slate-900 placeholder:text-slate-400 sm:text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <span
            id="new-workspace-timezone"
            className="block text-sm font-semibold text-slate-700"
          >
            Time zone <Required />
          </span>
          <TimezoneSelect
            value={timezone || null}
            onChange={setChosenTimezone}
            aria-labelledby="new-workspace-timezone"
            aria-describedby="new-workspace-timezone-help"
          />
          <p
            id="new-workspace-timezone-help"
            className="text-sm font-medium text-slate-500 text-pretty"
          >
            For everything that has no time zone of its own. You can change it
            later in the settings.
          </p>
        </div>
      </form>
    </Modal>
  );
}

function Required() {
  return (
    <span className="text-rose-600" aria-hidden="true">
      *
    </span>
  );
}
