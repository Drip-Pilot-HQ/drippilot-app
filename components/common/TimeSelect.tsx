"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/common/Select";
import { formatClock } from "@/lib/utils/clock";

const QUARTERS = Array.from({ length: 96 }, (_, quarter) => {
  const [hours, minutes] = [Math.floor(quarter / 4), (quarter % 4) * 15];
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
});
/** The list cannot have an empty value. */
const ANY_TIME = "any";

interface TimeSelectProps {
  id?: string;
  /** HH:MM, or empty for any time. */
  value: string;
  onChange: (value: string) => void;
  /** Adds "Any time" to the list. */
  isOptional?: boolean;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}

export function TimeSelect({
  id,
  value,
  onChange,
  isOptional = false,
  ...aria
}: TimeSelectProps) {
  // A time from the API can be between two quarters.
  const times =
    !value || QUARTERS.includes(value) ? QUARTERS : [...QUARTERS, value].sort();

  return (
    <Select
      value={value || ANY_TIME}
      onValueChange={(next) => onChange(next === ANY_TIME ? "" : next)}
    >
      <SelectTrigger
        id={id}
        className="h-12 font-medium tabular-nums cursor-pointer hover:bg-slate-50 aria-invalid:border-red-400"
        {...aria}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="z-60 max-h-72">
        {isOptional && <SelectItem value={ANY_TIME}>Any time</SelectItem>}
        {times.map((time) => (
          <SelectItem key={time} value={time} className="tabular-nums">
            {formatClock(time)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
