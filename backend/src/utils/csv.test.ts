import { describe, it, expect } from "vitest";
import { parseAmount, parseCsv } from "./csv";

describe("parseAmount", () => {
  it.each([
    ["1250", 1250],
    ["1,250.00", 1250],
    ["$1,250.00", 1250],
    ["$75.50", 75.5],
    ["1,234,567.89", 1234567.89],
  ])("parses %s", (input, expected) => expect(parseAmount(input)).toBe(expected));

  it.each(["", "abc", "0", "-5", "(50)", "1.250,00", "12,50", "50 USD"])(
    "rejects %s instead of guessing",
    (input) => expect(parseAmount(input)).toBeNull(),
  );
});

describe("parseCsv", () => {
  it("handles Excel's byte-order mark", () => {
    expect(parseCsv(Buffer.from("\ufefffirstName,lastName\nA,B\n"))).toEqual([
      { firstName: "A", lastName: "B" },
    ]);
  });
  it("returns null for malformed CSV", () => {
    expect(parseCsv(Buffer.from('a,b\n"x'))).toBeNull();
  });
});
