import { createRationDesk, type DeskData, type RationDesk } from "../lib/ration-desk";

export const STORAGE_KEY = "ration-desk-v2";
const OLD_STORAGE_KEY = "ration-desk-families-v1";

export function loadDesk(): RationDesk {
  if (typeof window === "undefined") {
    return createRationDesk();
  }
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(OLD_STORAGE_KEY);
    if (!raw) {
      return createRationDesk();
    }
    return createRationDesk(JSON.parse(raw) as DeskData);
  } catch {
    return createRationDesk();
  }
}

export function saveDesk(desk: RationDesk): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
  } catch {
    // Ignore storage write failures (private mode/quota). The in-memory desk still works.
  }
}
