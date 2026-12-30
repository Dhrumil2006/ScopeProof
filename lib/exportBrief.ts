import type { PdfExportOptions } from "@/lib/exportPdf";
import type { WordExportOptions } from "@/lib/exportWord";
import type { AnalysisData } from "@/types";

export type ExportOptions = PdfExportOptions & WordExportOptions;

export async function buildPdfDocument(
  analysis: AnalysisData,
  options: ExportOptions
) {
  const { buildPdfDocument: build } = await import("@/lib/exportPdf");
  return build(analysis, options);
}

export async function buildWordDocumentBuffer(
  analysis: AnalysisData,
  options: ExportOptions
): Promise<Uint8Array> {
  const { buildWordDocumentBuffer: build } = await import("@/lib/exportWord");
  return build(analysis, options);
}

export async function downloadBriefAsPdf(
  analysis: AnalysisData,
  options: ExportOptions
): Promise<void> {
  const { downloadBriefAsPdf: download } = await import("@/lib/exportPdf");
  return download(analysis, options);
}

export async function downloadBriefAsWord(
  analysis: AnalysisData,
  options: ExportOptions
): Promise<void> {
  const { downloadBriefAsWord: download } = await import("@/lib/exportWord");
  return download(analysis, options);
}
