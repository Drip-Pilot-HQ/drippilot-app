import { Button } from "@/components/branding/Button";

interface SettingsSectionProps {
  id: string;
  title: string;
  description: string;
  children: React.ReactNode;
  /** Without it there is no button, for settings that save themselves. */
  save?: {
    label: string;
    onSave: () => Promise<unknown>;
    canSave: boolean;
    isSaving: boolean;
  };
}

/** The title has the ID `<id>-title`, the description `<id>-description`. */
export function SettingsSection({
  id,
  title,
  description,
  children,
  save,
}: SettingsSectionProps) {
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      if (save?.canSave) await save.onSave();
    } catch {
      // The API client shows the reason.
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby={`${id}-title`}
      className="grid gap-5 p-5 sm:p-6 md:grid-cols-[2fr_3fr] md:gap-10"
    >
      <div>
        <h2 id={`${id}-title`} className="text-base font-bold text-slate-900">
          {title}
        </h2>
        <p
          id={`${id}-description`}
          className="mt-1 text-sm font-medium text-slate-500 text-pretty"
        >
          {description}
        </p>
      </div>

      <div className="min-w-0 space-y-4">
        {children}
        {save && (
          <Button
            type="submit"
            disabled={!save.canSave}
            isLoading={save.isSaving}
            className="h-11 rounded-xl px-5 text-sm"
          >
            {save.isSaving ? "Saving…" : save.label}
          </Button>
        )}
      </div>
    </form>
  );
}
