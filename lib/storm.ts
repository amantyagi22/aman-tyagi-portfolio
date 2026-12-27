import { useSyncExternalStore } from "react";

/* The weather: a switch in the top bar that the banner, the rain and the sound
   of the sea all follow. It survives moving between pages. */
let storm = false;
const listeners = new Set<() => void>();

export const isStorm = () => storm;

export function flipStorm() {
  storm = !storm;
  document.documentElement.toggleAttribute("data-storm", storm);
  listeners.forEach((fn) => fn());
}

export const useStorm = () =>
  useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => void listeners.delete(fn);
    },
    isStorm,
    () => false,
  );
