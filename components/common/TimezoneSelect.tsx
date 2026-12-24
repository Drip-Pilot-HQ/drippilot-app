"use client";

import { useId, useMemo, useRef, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Check, ChevronDown, Search } from "lucide-react";
import { useNow } from "@/lib/hooks/use-now";
import { cn } from "@/lib/utils";
import {
  TimezoneOption,
  cityOf,
  getBrowserTimezone,
  isSameTimezone,
  searchTimezones,
  timeIn,
  toOption,
} from "@/lib/utils/time-zone";

const US_TIMEZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
];

interface TimezoneSelectProps {
  value: string | null;
  onChange: (timezone: string) => void;
  /** The id of the visible label. */
  "aria-labelledby": string;
  "aria-describedby"?: string;
  /** Shown while no time zone is set. */
  placeholder?: string;
}

/** Shows the city and the time there. The search finds cities, names such as "Eastern Time" and short forms such as EST. */
export function TimezoneSelect({
  value,
  onChange,
  placeholder = "Select a time zone",
  "aria-labelledby": labelledBy,
  "aria-describedby": describedBy,
}: TimezoneSelectProps) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const now = useNow();

  return (
    <Popover.Root open={isOpen} onOpenChange={setIsOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          id={id}
          aria-labelledby={`${labelledBy} ${id}`}
          aria-describedby={describedBy}
          className={cn(
            "flex h-12 w-full items-center gap-3 rounded-xl border bg-white px-4 text-sm font-medium transition-colors cursor-pointer",
            isOpen
              ? "border-primary ring-2 ring-primary/10"
              : "border-slate-200 hover:bg-slate-50",
          )}
        >
          <span
            className={cn(
              "flex-1 truncate text-left",
              value ? "text-slate-900" : "text-slate-500",
            )}
          >
            {value ? cityOf(value) : placeholder}
          </span>
          {value && now && (
            <span className="shrink-0 text-slate-500 tabular-nums">
              {timeIn(value, now)}
            </span>
          )}
          <ChevronDown
            className={cn(
              "h-4 w-4 shrink-0 text-slate-400 transition-transform",
              isOpen && "rotate-180",
            )}
            aria-hidden="true"
          />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          collisionPadding={12}
          aria-label="Time zones"
          className="z-60 w-(--radix-popover-trigger-width) min-w-72 max-w-[calc(100vw-1.5rem)] rounded-xl border border-slate-200 bg-white shadow-xl"
        >
          <TimezoneList
            value={value}
            onSelect={(timezone) => {
              onChange(timezone);
              setIsOpen(false);
            }}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

interface TimezoneListProps {
  value: string | null;
  onSelect: (timezone: string) => void;
}

function TimezoneList({ value, onSelect }: TimezoneListProps) {
  const listId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const { suggested, others } = useMemo(
    () => findZones(query, value),
    [query, value],
  );
  const zones = [...suggested, ...others];

  const moveTo = (index: number) => {
    const next = Math.max(0, Math.min(index, zones.length - 1));
    setActiveIndex(next);
    listRef.current
      ?.querySelector(`[data-index="${next}"]`)
      ?.scrollIntoView({ block: "nearest" });
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    const actions: Record<string, () => void> = {
      ArrowDown: () => moveTo(activeIndex + 1),
      ArrowUp: () => moveTo(activeIndex - 1),
      Enter: () => zones[activeIndex] && onSelect(zones[activeIndex].id),
    };
    if (!actions[event.key]) return;
    event.preventDefault();
    actions[event.key]();
  };

  const renderZone = (zone: TimezoneOption, index: number) => (
    <Zone
      key={zone.id}
      id={`${listId}-${index}`}
      index={index}
      zone={zone}
      isActive={index === activeIndex}
      isSelected={value !== null && isSameTimezone(zone.id, value)}
      onSelect={() => onSelect(zone.id)}
      onHover={() => setActiveIndex(index)}
    />
  );

  return (
    <>
      <div className="flex items-center gap-2 border-b border-slate-100 px-4 focus-within:border-primary">
        <Search
          className="w-4 h-4 text-slate-400 shrink-0"
          aria-hidden="true"
        />
        <input
          type="text"
          role="combobox"
          aria-label="Search time zones"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={
            zones.length > 0 ? `${listId}-${activeIndex}` : undefined
          }
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
            listRef.current?.scrollTo({ top: 0 });
          }}
          onKeyDown={handleKeyDown}
          placeholder="City or zone, e.g. Chicago or EST…"
          className="h-11 w-full bg-transparent text-base sm:text-sm text-slate-900 placeholder:text-slate-400 outline-none!"
        />
      </div>
      <div
        ref={listRef}
        id={listId}
        role="listbox"
        aria-label="Time zones"
        className="max-h-64 overflow-y-auto overscroll-contain p-1"
      >
        {zones.length === 0 && (
          <p className="px-3 py-6 text-center text-sm text-slate-500">
            No time zone found. Try a big city nearby.
          </p>
        )}
        {suggested.map(renderZone)}
        {suggested.length > 0 && (
          <div className="my-1 border-t border-slate-100" role="separator" />
        )}
        {others.map((zone, index) =>
          renderZone(zone, suggested.length + index),
        )}
      </div>
    </>
  );
}

/** Without a search, the most likely ones come first: the current one, the one of this computer and the big US ones. */
function findZones(query: string, value: string | null) {
  const found = searchTimezones(query);
  if (query.trim()) return { suggested: [], others: found };

  const ids = [value, getBrowserTimezone(), ...US_TIMEZONES]
    .filter((id) => id !== null)
    .filter(
      (id, index, all) =>
        all.findIndex((other) => isSameTimezone(id, other)) === index,
    );
  return { suggested: ids.map(toOption), others: found };
}

interface ZoneProps {
  id: string;
  index: number;
  zone: TimezoneOption;
  isActive: boolean;
  isSelected: boolean;
  onSelect: () => void;
  onHover: () => void;
}

/** The focus stays in the search field, so the arrow keys and typing work together. */
function Zone({
  id,
  index,
  zone,
  isActive,
  isSelected,
  onSelect,
  onHover,
}: ZoneProps) {
  return (
    <div
      id={id}
      role="option"
      aria-selected={isSelected}
      data-index={index}
      onClick={onSelect}
      onMouseMove={onHover}
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm [content-visibility:auto] [contain-intrinsic-size:auto_52px]",
        isActive && "bg-slate-100",
      )}
    >
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "block truncate text-slate-900",
            isSelected ? "font-bold" : "font-medium",
          )}
        >
          {zone.city}
        </span>
        <span className="block truncate text-xs text-slate-500">
          {zone.name}
        </span>
      </span>
      <span className="shrink-0 text-xs text-slate-500 tabular-nums">
        {zone.offset}
      </span>
      <Check
        className={cn(
          "h-4 w-4 shrink-0 text-primary",
          !isSelected && "invisible",
        )}
        aria-hidden="true"
      />
    </div>
  );
}
