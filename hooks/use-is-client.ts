"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// `false` during SSR/prerender and the hydration render, `true` afterwards.
// Gates browser-only reads (storage, cookies, viewport) without a
// hydration mismatch.
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
