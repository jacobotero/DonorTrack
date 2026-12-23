import { parse } from "csv-parse/sync";

// `bom: true` matters: Excel's "CSV UTF-8" export starts with a byte-order
// mark, which otherwise becomes part of the first column's name.
// Returns null when the file isn't parseable as CSV.
export function parseCsv(buffer: Buffer): Record<string, string>[] | null {
  try {
    return parse(buffer.toString("utf-8"), {
      bom: true,
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });
  } catch {
    return null;
  }
}

// Parses "1250", "1,250.00" and "$1,250.00". Anything else is null rather than
// a guess: parseFloat("1,250.00") is 1, which would silently corrupt records.
export function parseAmount(value: string): number | null {
  const text = value.trim().replace(/^\$\s*/, "");
  if (!/^(\d+|\d{1,3}(,\d{3})+)(\.\d+)?$/.test(text)) return null;
  const amount = Number(text.replace(/,/g, ""));
  return amount > 0 ? amount : null;
}
