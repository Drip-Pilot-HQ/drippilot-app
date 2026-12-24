import { cn } from "@/lib/utils";

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  "aria-labelledby": string;
  "aria-describedby"?: string;
}

export function Switch({ checked, onChange, ...aria }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative w-11 h-6 shrink-0 rounded-full transition-colors cursor-pointer touch-manipulation",
        // A larger area for fingers.
        "after:absolute after:-inset-2.5",
        checked ? "bg-primary" : "bg-slate-300 hover:bg-slate-400",
      )}
      {...aria}
    >
      <span
        className={cn(
          "absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow transition-transform",
          checked && "translate-x-5",
        )}
      />
    </button>
  );
}
