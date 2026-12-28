import { describe, expect, it } from "vitest";

import {
  amountText,
  firstActive,
  isWholeRow,
  labelOf,
  readAmount,
  searchReference,
  total,
} from "./balance-model";

const ENTRIES = [
  { key: "10", parent: null, label: "Bois" },
  { key: "101", parent: "10", label: "Ch\u00eane" },
  { key: "20", parent: null, label: "M\u00e9tal bois" },
];

describe("amounts of a balanced table", () => {
  it.each([
    ["1 234,5", "fr", "1234.5"],
    ["1\u202f234,50 kg", "fr", "1234.5"],
    ["1.234", "fr", "1234"],
    ["1.234", "en", "1.234"],
    ["1,234", "en", "1234"],
    ["0,125", "en", "0.125"],
    ["1,234.5", "en", "1234.5"],
    ["1.234.567", "fr", "1234567"],
    ["+7", "en", "7"],
  ] as const)("reads %s in %s", (typed, locale, value) => {
    expect(amountText(readAmount(typed, locale, "kg") ?? -1n)).toBe(value);
  });

  it.each(["", "abc", "-3", "1 23", "1,2,3", "12.", "1 234.567,8", "1.2.3,4"])(
    "does not guess %s",
    (typed) => {
      expect(readAmount(typed, "en")).toBeUndefined();
    },
  );

  it("adds without losing a digit", () => {
    const rows = ["0.1", "0.2", "9007199254740993"].map((left) => ({ key: "", left, right: "" }));
    expect(amountText(total(rows, "left", "en"))).toBe("9007199254740993.3");
  });

  it("wants a key and one amount above zero", () => {
    const row = { key: "10", left: "5", right: "" };
    expect(isWholeRow(row, "en")).toBe(true);
    for (const change of [{ key: " " }, { right: "5" }, { left: "" }, { left: "0" }]) {
      expect(isWholeRow({ ...row, ...change }, "en")).toBe(false);
    }
  });
});

describe("keys of a balanced table", () => {
  const keys = (query: string) => searchReference(ENTRIES, query).map((entry) => entry.key);

  it("searches by key first, then by label without accents", () => {
    expect(keys("10")).toEqual(["10", "101"]);
    expect(keys("chene")).toEqual(["101"]);
    expect(keys("bois")).toEqual(["10", "20"]);
    expect(keys(" ")).toEqual([]);
  });

  it("does not replace a key that is only begun", () => {
    expect(firstActive(searchReference(ENTRIES, "1"), "1")).toBe(-1);
    expect(firstActive(searchReference(ENTRIES, "10"), "10")).toBe(0);
    expect(firstActive(searchReference(ENTRIES, "chene"), "chene")).toBe(0);
  });

  it("names a longer key by the nearest known one", () => {
    expect(labelOf(ENTRIES, "1015")).toBe("Ch\u00eane");
    expect(labelOf(ENTRIES, "9")).toBe("");
  });
});
