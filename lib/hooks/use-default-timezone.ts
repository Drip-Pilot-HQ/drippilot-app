import { useSyncExternalStore } from "react";
import { getBrowserTimezone } from "@/lib/utils/time-zone";
import { useSendingSettingsQuery } from "@/store/server/sending-settings.queries";

const subscribe = () => () => {};

/** For something new: the time zone that the workspace chose, else the one of this computer. Empty on the server. */
export function useDefaultTimezone(): string {
  const browser = useSyncExternalStore(subscribe, getBrowserTimezone, () => "");
  const { data: settings } = useSendingSettingsQuery();
  return settings && !settings.timezoneIsDefault ? settings.timezone : browser;
}
