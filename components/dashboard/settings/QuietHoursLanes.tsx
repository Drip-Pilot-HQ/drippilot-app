"use client";

import { useNow } from "@/lib/hooks/use-now";
import { cn } from "@/lib/utils";
import { DAY_MINUTES, minutesBetween } from "@/lib/utils/clock";
import { cityOf, clockIn, timeIn } from "@/lib/utils/time-zone";

/** The bar goes from noon to noon, so the night is in the middle and in one piece. */
const FIRST_HOUR = "12:00";
const TICKS = ["12 PM", "6 PM", "12 AM", "6 AM", "12 PM"];

const toPercent = (minutes: number) => (minutes / DAY_MINUTES) * 100;

interface QuietHoursLanesProps {
  start: string;
  end: string;
  forCampaigns: boolean;
  /** Whose time the marker shows. */
  timezone: string;
  className?: string;
}

/** Shows for a whole day who sends when. The text next to it says the same, so screen readers skip it. */
export function QuietHoursLanes({
  start,
  end,
  forCampaigns,
  timezone,
  className,
}: QuietHoursLanesProps) {
  const now = useNow();
  const left =
    now && toPercent(minutesBetween(FIRST_HOUR, clockIn(timezone, now)));

  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex gap-3 select-none text-[11px] font-semibold text-slate-500 tabular-nums",
        className,
      )}
    >
      <div className="flex flex-col gap-1.5 pt-5 leading-4">
        <span>AI replies</span>
        <span>Campaigns</span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="relative space-y-1.5 pt-5">
          <Lane start={start} end={end} isQuiet />
          <Lane start={start} end={end} isQuiet={forCampaigns} />
          {now && left !== null && (
            <>
              <span
                style={{ left: `${left}%` }}
                className={cn(
                  "absolute top-0 leading-4 whitespace-nowrap text-slate-700",
                  left > 75
                    ? "-translate-x-full"
                    : left > 25 && "-translate-x-1/2",
                )}
              >
                {timeIn(timezone, now)} in {cityOf(timezone)}
              </span>
              <div
                style={{ left: `${left}%` }}
                className="absolute top-4 -bottom-1 w-0.5 -translate-x-1/2 rounded-full bg-primary ring-2 ring-white"
              />
            </>
          )}
        </div>

        <div className="relative mt-1.5 h-4 leading-4 font-medium">
          {TICKS.map((tick, index) => (
            <span
              key={index}
              style={{ left: `${index * 25}%` }}
              className={cn(
                "absolute whitespace-nowrap",
                index > 0 && index < 4 && "-translate-x-1/2",
                index === 4 && "-translate-x-full",
              )}
            >
              {tick}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

interface LaneProps {
  start: string;
  end: string;
  isQuiet: boolean;
}

function Lane({ start, end, isQuiet }: LaneProps) {
  const from = toPercent(minutesBetween(FIRST_HOUR, start));
  const length = toPercent(minutesBetween(start, end));
  // Quiet hours over noon are cut in two: the second piece starts at the left.
  const pieces = [
    { left: from, width: Math.min(length, 100 - from) },
    { left: 0, width: Math.max(0, from + length - 100) },
  ];

  return (
    <div className="relative h-4 overflow-hidden rounded-md bg-primary/20">
      {pieces.map(({ left, width }, index) => (
        <div
          key={index}
          style={{ left: `${left}%`, width: `${width}%` }}
          className={cn(
            "absolute inset-y-0 bg-indigo-950 transition-opacity duration-200",
            !isQuiet && "opacity-0",
          )}
        />
      ))}
    </div>
  );
}
