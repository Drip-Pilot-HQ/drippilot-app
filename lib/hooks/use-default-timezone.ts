import { useSyncExternalStore } from "react";
import { getBrowserTimezone } from "@/lib/utils/time-zone";

const subscribe = () => () => {};

/** For something new: the time zone of this computer. Empty on the server. */
export function useDefaultTimezone(): string {
  return useSyncExternalStore(subscribe, getBrowserTimezone, () => "");
}
