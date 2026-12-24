import { useSyncExternalStore } from "react";

const MINUTE = 60_000;

const subscribe = (onChange: () => void) => {
  const timer = setInterval(onChange, 5_000);
  return () => clearInterval(timer);
};
const readMinute = () => Math.floor(Date.now() / MINUTE);

/** The time, new every minute. Null on the server. */
export function useNow(): Date | null {
  const minute = useSyncExternalStore(subscribe, readMinute, () => null);
  return minute === null ? null : new Date(minute * MINUTE);
}
