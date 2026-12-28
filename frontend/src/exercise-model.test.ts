import type { TemplateResult } from "lit";
import { describe, expect, it } from "vitest";

import data from "../e2e/exercise-data.json";
import { renderBlocks, renderInline } from "./course-blocks";
import { fieldTone, formatDate, formatDecimal, hasAnswer } from "./exercise-model";

/** Puts a template back together, without a browser. */
function flat(value: unknown): string {
  if (Array.isArray(value)) return value.map(flat).join("");
  if (typeof value === "string") return value;
  if (typeof value !== "object" || value === null || !("strings" in value)) return "";
  const template = value as TemplateResult;
  return template.strings.reduce(
    (text, part, index) => text + part + flat(template.values[index]),
    "",
  );
}

describe("exercise numbers", () => {
  it("writes each number as its reader expects it", () => {
    expect(formatDecimal("1234.5", 2, "en", "€")).toBe("1,234.50\u00a0€");
    expect(formatDecimal("1234.5", 2, "fr", "€")).toBe("1\u202f234,50\u00a0€");
    expect(formatDecimal("-3", 0, "fr")).toBe("\u22123");
  });

  it("keeps every digit of a long amount", () => {
    expect(formatDecimal("12345678901234567890.12", 2, "en")).toBe(
      "12,345,678,901,234,567,890.12",
    );
  });

  it("writes a date without moving it by a day", () => {
    expect(formatDate("2026-01-01", "fr")).toBe("1 janvier 2026");
  });

  it("knows when nothing was answered", () => {
    expect(hasAnswer({})).toBe(false);
    expect(hasAnswer({ a: "  " })).toBe(false);
    expect(hasAnswer({ a: "0" })).toBe(true);
    expect(fieldTone("carried")).toBe("good");
    expect(fieldTone("blank")).toBe("rest");
  });
});

describe("course blocks", () => {
  const options = { locale: "fr" as const };

  it("draws the statement the engine sends", () => {
    const text = flat(renderBlocks(data["block-mass"].fr.question.statement, options));
    expect(text).toContain("Un bloc de ");
    expect(text).toContain("0,2\u00a0g");
  });

  it("skips what it does not know and never reads a text as HTML", () => {
    expect(flat(renderBlocks([{ type: "html", html: "<b>no</b>" }], options))).toBe("");
    const [rendered] = renderInline([{ type: "text", text: "<img onerror=x>" }], options);
    // A string is given to Lit as a text, never as a template.
    expect(rendered).toBe("<img onerror=x>");
  });

  it("stops on a structure without end", () => {
    const loop: Record<string, unknown> = { type: "strong" };
    loop.children = [loop];
    expect(() => flat(renderInline([loop], options))).not.toThrow();
  });
});
