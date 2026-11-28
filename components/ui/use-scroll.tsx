"use client";
import React from "react";

function subscribe(onScroll: () => void) {
  window.addEventListener("scroll", onScroll);
  return () => window.removeEventListener("scroll", onScroll);
}

export function useScroll(threshold: number) {
  return React.useSyncExternalStore(
    subscribe,
    () => window.scrollY > threshold,
    () => false,
  );
}
