import { afterEach, describe, expect, it, vi } from "vitest";

import { parseSchemePreference, readSchemePreference, saveSchemePreference } from "./color-scheme";

afterEach(() => vi.unstubAllGlobals());

describe("colour scheme preference", () => {
  it("falls back to the system setting for unknown values", () => {
    expect(parseSchemePreference("dark")).toBe("dark");
    expect(parseSchemePreference("sepia")).toBe("auto");
    expect(parseSchemePreference(null)).toBe("auto");
  });

  it("stores a forced scheme and forgets it when set back to auto", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
      removeItem: (key: string) => store.delete(key),
    });
    saveSchemePreference("light");
    expect(readSchemePreference()).toBe("light");
    saveSchemePreference("auto");
    expect(store.size).toBe(0);
    expect(readSchemePreference()).toBe("auto");
  });

  it("survives blocked browser storage", () => {
    const blocked = () => {
      throw new Error("blocked");
    };
    vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked, removeItem: blocked });
    expect(() => saveSchemePreference("dark")).not.toThrow();
    expect(readSchemePreference()).toBe("auto");
  });
});
