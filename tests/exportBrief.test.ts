import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildPdfDocument, buildWordDocumentBuffer } from "@/lib/exportBrief";
import { instantiateSampleAnalysis, SAMPLE_PRESETS } from "@/lib/sampleData";

async function loadLocalFont(filename: string): Promise<Uint8Array> {
  const fullPath = path.resolve(process.cwd(), "public", "fonts", filename);
  const buf = await readFile(fullPath);
  return new Uint8Array(buf);
}

describe("exportBrief PDF and Word exports", () => {
  it("embeds Noto Sans Latin, Devanagari, and Gujarati fonts into jsPDF and builds valid PDFs", async () => {
    for (const preset of SAMPLE_PRESETS) {
      const sample = instantiateSampleAnalysis(preset);
      const doc = await buildPdfDocument(sample, {
        tone: "friendly",
        channel: "email",
        loadFontBytes: loadLocalFont,
      });

      const fontList = doc.getFontList();
      expect(fontList).toHaveProperty("NotoSans");
      expect(fontList).toHaveProperty("NotoSansDevanagari");
      expect(fontList).toHaveProperty("NotoSansGujarati");

      const ab = doc.output("arraybuffer");
      expect(ab.byteLength).toBeGreaterThan(20_000);
      const header = new TextDecoder().decode(new Uint8Array(ab.slice(0, 5)));
      expect(header).toBe("%PDF-");
    }
  });

  it("builds valid Word (.docx) binaries for English, Hindi, and Gujarati samples", async () => {
    for (const preset of SAMPLE_PRESETS) {
      const sample = instantiateSampleAnalysis(preset);
      const bytes = await buildWordDocumentBuffer(sample, {
        tone: "formal",
        channel: "email",
      });
      expect(bytes.byteLength).toBeGreaterThan(5_000);
      // DOCX is a ZIP container starting with 'PK'
      expect(bytes[0]).toBe(0x50);
      expect(bytes[1]).toBe(0x4b);
    }
  });
});
