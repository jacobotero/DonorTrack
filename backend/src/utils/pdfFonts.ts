import type PDFDocument from "pdfkit";

// PDFKit's built-in Helvetica only covers Windows-1252 (Western European), so a
// name like "Nguyễn" or "Łukasz" comes out garbled.
const WINDOWS_1252 =
  /^[\x00-\x7f\xa0-\xff\u20ac\u201a\u0192\u201e\u2026\u2020\u2021\u02c6\u2030\u0160\u2039\u0152\u017d\u2018\u2019\u201c\u201d\u2022\u2013\u2014\u02dc\u2122\u0161\u203a\u0153\u017e\u0178]*$/;

const HELVETICA = { regular: "Helvetica", bold: "Helvetica-Bold" };

/**
 * Picks the document's fonts and applies the regular one. Keeps the usual
 * Helvetica look unless some text needs wider coverage, in which case it uses
 * DejaVu Sans (extended Latin, Vietnamese, Cyrillic, Greek).
 */
export function applyFonts(
  doc: InstanceType<typeof PDFDocument>,
  texts: Array<string | null | undefined>
) {
  const fonts = texts.every((t) => !t || WINDOWS_1252.test(t))
    ? HELVETICA
    : {
        regular: require.resolve("dejavu-fonts-ttf/ttf/DejaVuSans.ttf"),
        bold: require.resolve("dejavu-fonts-ttf/ttf/DejaVuSans-Bold.ttf"),
      };
  doc.font(fonts.regular);
  return fonts;
}
