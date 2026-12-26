"use client";

import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

// The technology the visitor picked, shared by the skill fleet and the project list.
let selected: string | null = null;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useFilter = () => useSyncExternalStore(subscribe, () => selected, () => null);

export function setFilter(next: string | null) {
  const apply = () => {
    selected = next;
    listeners.forEach((listener) => listener());
  };
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
  const root = document.documentElement;
  root.dataset.filtering = "";
  document.startViewTransition(() => flushSync(apply)).finished.finally(() => delete root.dataset.filtering);
}
