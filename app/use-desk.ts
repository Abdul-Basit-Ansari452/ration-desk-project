"use client";

import { useSyncExternalStore } from "react";
import { createRationDesk, type RationDesk } from "../lib/ration-desk";
import { loadDesk, saveDesk } from "./desk-storage";

type DeskStore = {
  desk: RationDesk;
  loaded: boolean;
};

let store: DeskStore = { desk: createRationDesk(), loaded: false };
const listeners = new Set<() => void>();
let loadScheduled = false;

function emit(): void {
  for (const listener of listeners) listener();
}

function ensureLoaded(): void {
  if (store.loaded || loadScheduled || typeof window === "undefined") return;
  loadScheduled = true;
  queueMicrotask(() => {
    store = { desk: loadDesk(), loaded: true };
    loadScheduled = false;
    emit();
  });
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  ensureLoaded();
  return () => listeners.delete(listener);
}

function getSnapshot(): DeskStore {
  return store;
}

export function useDesk(): { desk: RationDesk; loaded: boolean; save: () => void } {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  function save(): void {
    saveDesk(snap.desk);
    // desk is mutated in place by RationDesk methods; emit so other route components refresh.
    store = { desk: snap.desk, loaded: true };
    emit();
  }
  return { desk: snap.desk, loaded: snap.loaded, save };
}
