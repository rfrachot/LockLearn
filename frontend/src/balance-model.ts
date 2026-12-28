import type { UiLanguage } from "./i18n";

/** Rows of a balanced table, as typed. The backend alone grades them. */

export interface BalanceRow {
  key: string;
  left: string;
  right: string;
}

export interface ReferenceEntry {
  key: string;
  parent: string | null;
  label: string;
}

export interface ReferenceTable {
  title: string;
  entries: ReferenceEntry[];
}

export const SIDES = ["left", "right"] as const;
export type Side = (typeof SIDES)[number];
export const MAX_ROWS = 40;
const SCALE = 6;

export const emptyRow = (): BalanceRow => ({ key: "", left: "", right: "" });
export const isEmptyRow = (row: BalanceRow): boolean =>
  row.key.trim() === "" && row.left.trim() === "" && row.right.trim() === "";

const DECIMAL_MARK: Record<UiLanguage, string> = { en: ".", fr: "," };

/** Removes thousands separators, only when every group has three digits. */
function ungroup(whole: string, separator: string): string {
  const [first, ...others] = whole.split(separator);
  const grouped = /^\d{1,3}$/.test(first) && others.every((group) => /^\d{3}$/.test(group));
  return grouped ? first + others.join("") : "";
}

/**
 * Reads an amount for the totals shown while typing, with the rules of the backend, which
 * alone grades. Returns millionths: a JavaScript number would lose digits.
 */
export function readAmount(
  text: string,
  locale: UiLanguage,
  unit?: string | null,
): bigint | undefined {
  let plain = text.replace(/\s+/g, " ").trim();
  if (unit) {
    const [folded, wanted] = [plain.toLowerCase(), unit.toLowerCase()];
    if (folded.endsWith(wanted)) plain = plain.slice(0, -unit.length).trim();
    else if (folded.startsWith(wanted)) plain = plain.slice(unit.length).trim();
  }
  plain = plain.replace(/^\+\s*/, "");
  const spaced = plain.includes(" ");
  if (spaced) {
    const whole = plain.split(/[.,]/, 1)[0];
    plain = ungroup(whole, " ") + plain.slice(whole.length);
  }
  const mark = plain.lastIndexOf(",") > plain.lastIndexOf(".") ? "," : ".";
  const place = plain.lastIndexOf(mark);
  if (place >= 0) {
    const [whole, fraction] = [plain.slice(0, place), plain.slice(place + 1)];
    const other = mark === "," ? "." : ",";
    if (whole.includes(mark)) {
      if (spaced || whole.includes(other)) return undefined;
      plain = ungroup(plain, mark);
    } else if (whole.includes(other)) {
      if (spaced) return undefined;
      plain = `${ungroup(whole, other)}.${fraction}`;
    } else {
      const thousands =
        !spaced && /^[1-9]\d{0,2}$/.test(whole) && fraction.length === 3 &&
        mark !== DECIMAL_MARK[locale];
      plain = thousands ? whole + fraction : `${whole}.${fraction}`;
    }
  }
  const match = /^(\d{1,16})(?:\.(\d{1,6}))?$/.exec(plain);
  if (match === null) return undefined;
  return BigInt(match[1] + (match[2] ?? "").padEnd(SCALE, "0"));
}

/** Writes millionths as an exact decimal text. */
export function amountText(value: bigint): string {
  const digits = (value < 0n ? -value : value).toString().padStart(SCALE + 1, "0");
  const fraction = digits.slice(-SCALE).replace(/0+$/, "");
  const whole = digits.slice(0, -SCALE);
  return `${value < 0n ? "-" : ""}${whole}${fraction === "" ? "" : `.${fraction}`}`;
}

/** Tells whether a row can be graded: a key and one amount that can be read. */
export function isWholeRow(row: BalanceRow, locale: UiLanguage, unit?: string | null): boolean {
  const filled = SIDES.filter((side) => row[side].trim() !== "");
  if (row.key.trim() === "" || filled.length !== 1) return false;
  return (readAmount(row[filled[0]], locale, unit) ?? 0n) > 0n;
}

export function total(
  rows: readonly BalanceRow[],
  side: Side,
  locale: UiLanguage,
  unit?: string | null,
): bigint {
  return rows.reduce((sum, row) => sum + (readAmount(row[side], locale, unit) ?? 0n), 0n);
}

const plainText = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** Finds entries by the start of their key, or by words of their label. */
export function searchReference(
  entries: readonly ReferenceEntry[],
  query: string,
  limit = 8,
): ReferenceEntry[] {
  const words = plainText(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const typed = words.join(" ");
  const byKey = entries
    .filter((entry) => plainText(entry.key).startsWith(typed))
    .sort((a, b) => Number(plainText(b.key) === typed) - Number(plainText(a.key) === typed));
  const byLabel = entries.filter(
    (entry) =>
      !byKey.includes(entry) &&
      words.every((word) => plainText(`${entry.key} ${entry.label}`).includes(word)),
  );
  return [...byKey, ...byLabel].slice(0, limit);
}

/**
 * The entry that Enter takes without choosing one: none while a key is only begun, for a
 * key typed in full may be missing from the table.
 */
export function firstActive(found: readonly ReferenceEntry[], query: string): number {
  const typed = plainText(query).trim();
  const first = found[0] === undefined ? "" : plainText(found[0].key);
  return first.startsWith(typed) && first !== typed ? -1 : 0;
}

/** What is sent: the cells that hold something. */
export function filledRows(rows: readonly BalanceRow[]): Partial<BalanceRow>[] {
  return rows
    .filter((row) => !isEmptyRow(row))
    .map((row) => Object.fromEntries(Object.entries(row).filter(([, text]) => text.trim() !== "")));
}

/** The label of a key, or that of the nearest shorter one: "1011" may only exist as "101". */
export function labelOf(entries: readonly ReferenceEntry[], key: string): string {
  const wanted = key.trim().toLowerCase();
  let best: ReferenceEntry | undefined;
  for (const entry of entries) {
    const known = entry.key.toLowerCase();
    if (wanted.startsWith(known) && known.length > (best?.key.length ?? 0)) best = entry;
  }
  return best?.label ?? "";
}

