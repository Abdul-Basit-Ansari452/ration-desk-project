import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type Listener = () => void;

class MemoryStorage {
  private map = new Map<string, string>();
  getItem(key: string): string | null { return this.map.has(key) ? this.map.get(key)! : null; }
  setItem(key: string, value: string): void { this.map.set(key, String(value)); }
  removeItem(key: string): void { this.map.delete(key); }
  clear(): void { this.map.clear(); }
}

describe("UI loading/store state updates (Loading... never stays stuck)", () => {
  const originalWindow = (globalThis as any).window;
  const originalLocalStorage = (globalThis as any).localStorage;

  beforeEach(() => {
    vi.resetModules();
    const storage = new MemoryStorage();
    (globalThis as any).window = { localStorage: storage };
    (globalThis as any).localStorage = storage;
  });

  afterEach(() => {
    (globalThis as any).window = originalWindow;
    (globalThis as any).localStorage = originalLocalStorage;
    vi.restoreAllMocks();
  });

  it("loads desk state on client subscription so loaded becomes true (no stuck Loading... state)", async () => {
    const mod = await import("../app/use-desk");
    mod.__resetDeskForTests();

    let snapshot = { desk: mod.__internal_getState().desk, loaded: mod.__internal_getState().loaded };
    const listener = vi.fn(() => { snapshot = mod.__internal_getState(); });
    const unsub = mod.__internal_subscribe(listener as Listener);

    // Initially not loaded (server/first render equivalent)
    expect(snapshot.loaded).toBe(false);

    // Allow scheduled microtask load to run
    await Promise.resolve();
    await Promise.resolve();

    expect(listener).toHaveBeenCalled();
    expect(mod.__internal_getState().loaded).toBe(true);
    expect(snapshot.loaded).toBe(true);

    unsub();
  });

  it("save() persists current desk data and notifies listeners (UI state update)", async () => {
    const mod = await import("../app/use-desk");
    mod.__resetDeskForTests();

    const listener = vi.fn();
    const unsub = mod.__internal_subscribe(listener as Listener);
    await Promise.resolve();
    await Promise.resolve();

    const state = mod.__internal_getState();
    expect(state.loaded).toBe(true);
    // mutate desk like UI would, then save
    state.desk.registerFamily({
      name: "Amina Bibi",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Lyari",
      members: 4,
      income: 32000,
    });
    mod.__internal_save();

    const raw = (globalThis as any).localStorage.getItem("ration-desk-v2");
    expect(raw).toContain("Amina Bibi");
    expect(listener).toHaveBeenCalled();

    unsub();
  });
});
