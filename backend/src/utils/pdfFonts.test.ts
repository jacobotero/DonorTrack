import { describe, expect, it } from "vitest";
import PDFDocument from "pdfkit";
import { applyFonts } from "./pdfFonts";

describe("applyFonts", () => {
  it.each(["José Núñez", "O’Brien – “Fund”", null])("keeps Helvetica for %s", (name) => {
    expect(applyFonts(new PDFDocument(), [name]).regular).toBe("Helvetica");
  });
  it.each(["Nguyễn", "Łukasz", "Иван"])("switches to DejaVu for %s", (name) => {
    expect(applyFonts(new PDFDocument(), ["Ann", name]).regular).toContain("DejaVuSans.ttf");
  });
});
