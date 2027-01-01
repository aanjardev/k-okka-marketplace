"use client";
import { useSyncExternalStore, type SetStateAction } from "react";
function subscribe(fn: () => void) {
  window.addEventListener("draft", fn);
  return () => window.removeEventListener("draft", fn);
}
// Session scoped so that navigation and reloads keep the same draft.
export function useDraft<T>(name: string, initial: T) {
  const key = "kokka:" + name;
  const read = () => sessionStorage.getItem(key);
  const raw = useSyncExternalStore(subscribe, read, () => null);
  const parse = (s: string | null): T => (s === null ? initial : JSON.parse(s));
  function update(next: SetStateAction<T>) {
    const value =
      typeof next === "function"
        ? (next as (old: T) => T)(parse(read()))
        : next;
    if (value === undefined) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event("draft"));
  }
  return [parse(raw), update] as const;
}
