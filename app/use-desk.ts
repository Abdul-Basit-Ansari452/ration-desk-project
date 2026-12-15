"use client";

import { useSyncExternalStore } from "react";
import { createRationDesk, type RationDesk } from "../lib/ration-desk";
import { loadDesk, saveDesk } from "./desk-storage";

type DeskStore = {
  desk: RationDesk;
  loaded: boolean;
};

const listeners = new Set<() => void>();
let state: DeskStore = { desk: createRationDesk(), loaded: false };
const serverState: DeskStore = { desk: createRationDesk(), loaded: false };
let loadScheduled = false;

function emit(): void {
  for (const listener of listeners) listener();
}

function scheduleLoad(): void {
  if (state.loaded || loadScheduled || typeof window === "undefined") return;
  loadScheduled = true;
  queueMicrotask(() => {
    loadScheduled = false;
    if (state.loaded) return;
    state = { desk: loadDesk(), loaded: true };
    emit();
  });
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  scheduleLoad();
  return () => listeners.delete(listener);
}

function getSnapshot(): DeskStore {
  return state;
}

function getServerSnapshot(): DeskStore {
  return serverState;
}

export function useDesk(): { desk: RationDesk; loaded: boolean; save: () => void } {
  const current = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return {
    desk: current.desk,
    loaded: current.loaded,
    save: () => {
      saveDesk(state.desk);
      // Desk mutates in place; clone state ref to notify subscribers.
      state = { ...state };
      emit();
    },
  };
}

// Test/debug helpers (no effect on production behavior).
export function __resetDeskForTests(): void {
  state = { desk: createRationDesk(), loaded: false };
  loadScheduled = false;
}
export function __internal_getState(): DeskStore {
  return state;
}
export function __internal_subscribe(listener: () => void): () => void {
  return subscribe(listener);
}
export function __internal_save(): void {
  saveDesk(state.desk);
  state = { ...state };
  emit();
}
