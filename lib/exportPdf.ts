import type { jsPDF as JsPDFInstance } from "jspdf";
import { BRIEF_FIELD_META } from "@/lib/briefFields";
import { calculateReadiness } from "@/lib/readiness";
import {
  CATEGORY_LABELS,
  formatQuestionText,
  PROJECT_TEMPLATES,
} from "@/lib/templates";
import type { AnalysisData, QuestionChannel, QuestionTone } from "@/types";

export interface PdfExportOptions {
  tone: QuestionTone;
  channel: QuestionChannel;
  loadFontBytes?: (filename: string) => Promise<Uint8Array>;
}

const FONT_FILES = {
  regular: "NotoSans-Regular.ttf",
  bold: "NotoSans-Bold.ttf",
  devanagari: "NotoSansDevanagari-Regular.ttf",
  gujarati: "NotoSansGujarati-Regular.ttf",
} as const;

const INDIC_REGEX = /[\u0900-\u097F\u0A80-\u0AFF]/;

const fontBase64Cache = new Map<string, string>();
let browserFontsRegistered = false;

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

async function fetchFontBytes(
  filename: string,
  customLoader?: (filename: string) => Promise<Uint8Array>
): Promise<Uint8Array> {
  if (customLoader) {
    return customLoader(filename);
  }
  const res = await fetch(`/fonts/${filename}`);
  if (!res.ok) {
    throw new Error(`Could not load embedded font ${filename} (${res.status})`);
  }
  const buf = await res.arrayBuffer();
  return new Uint8Array(buf);
}

async function loadFontBase64(
  filename: string,
  customLoader?: (filename: string) => Promise<Uint8Array>
): Promise<string> {
  const cached = fontBase64Cache.get(filename);
  if (cached) return cached;

  const bytes = await fetchFontBytes(filename, customLoader);
  const b64 = uint8ToBase64(bytes);
  fontBase64Cache.set(filename, b64);
  return b64;
}

async function ensureBrowserIndicFonts(): Promise<void> {
  if (
    browserFontsRegistered ||
    typeof document === "undefined" ||
    typeof FontFace === "undefined"
  ) {
    return;
  }

  const specs = [
    { family: "ScopeProofSans", file: FONT_FILES.regular, weight: "400" },
    { family: "ScopeProofSans", file: FONT_FILES.bold, weight: "700" },
    {
      family: "ScopeProofDevanagari",
      file: FONT_FILES.devanagari,
      weight: "400",
    },
    { family: "ScopeProofGujarati", file: FONT_FILES.gujarati, weight: "400" },
  ];

  await Promise.all(
    specs.map(async (s) => {
      try {
        const face = new FontFace(s.family, `url(/fonts/${s.file})`, {
          weight: s.weight,
        });
        const loaded = await face.load();
        document.fonts.add(loaded);
      } catch {
        // Fallback to system Indic/Latin fonts if FontFace fails
      }
    })
  );
  browserFontsRegistered = true;
}

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidthPx: number
): string[] {
  const paragraphs = text.split("\n");
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }

    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidthPx) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }

  return lines;
}

function renderShapedBlockToPng(
  text: string,
  options: {
    widthMm: number;
    fontSizePt: number;
    bold?: boolean;
    color?: string;
    italic?: boolean;
  }
): { dataUrl: string; heightMm: number } | null {
  if (typeof document === "undefined") return null;

  const scale = 3.5;
  const pxPerMm = 3.7795275591;
  const widthPx = Math.max(100, Math.round(options.widthMm * pxPerMm));
  const fontSizePx = options.fontSizePt * 1.3333;
  const lineHeightPx = Math.round(fontSizePx * 1.48);

  const probe = document.createElement("canvas");
  const probeCtx = probe.getContext("2d");
  if (!probeCtx) return null;

  const fontSpec = `${options.italic ? "italic " : ""}${
    options.bold ? "700" : "400"
  } ${fontSizePx}px "ScopeProofSans", "ScopeProofDevanagari", "ScopeProofGujarati", "Noto Sans", "Nirmala UI", sans-serif`;

  probeCtx.font = fontSpec;
  const lines = wrapCanvasLines(probeCtx, text, widthPx);
  const totalHeightPx = Math.max(lineHeightPx, lines.length * lineHeightPx + 4);

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(widthPx * scale);
  canvas.height = Math.round(totalHeightPx * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.scale(scale, scale);
  ctx.clearRect(0, 0, widthPx, totalHeightPx);
  ctx.font = fontSpec;
  ctx.fillStyle = options.color ?? "#142230";
  ctx.textBaseline = "top";

  lines.forEach((line, idx) => {
    ctx.fillText(line, 0, idx * lineHeightPx + 1);
  });

  return {
    dataUrl: canvas.toDataURL("image/png"),
    heightMm: totalHeightPx / pxPerMm,
  };
}

/**
 * Dynamically imports jsPDF and generates a PDF document with embedded Noto Sans Latin,
 * Devanagari, and Gujarati fonts.
 */
export async function buildPdfDocument(
  analysis: AnalysisData,
  options: PdfExportOptions
): Promise<JsPDFInstance> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const [regB64, boldB64, devB64, gujB64] = await Promise.all([
    loadFontBase64(FONT_FILES.regular, options.loadFontBytes),
    loadFontBase64(FONT_FILES.bold, options.loadFontBytes),
    loadFontBase64(FONT_FILES.devanagari, options.loadFontBytes),
    loadFontBase64(FONT_FILES.gujarati, options.loadFontBytes),
  ]);

  doc.addFileToVFS(FONT_FILES.regular, regB64);
  doc.addFont(FONT_FILES.regular, "NotoSans", "normal");

  doc.addFileToVFS(FONT_FILES.bold, boldB64);
  doc.addFont(FONT_FILES.bold, "NotoSans", "bold");

  doc.addFileToVFS(FONT_FILES.devanagari, devB64);
  doc.addFont(FONT_FILES.devanagari, "NotoSansDevanagari", "normal");

  doc.addFileToVFS(FONT_FILES.gujarati, gujB64);
  doc.addFont(FONT_FILES.gujarati, "NotoSansGujarati", "normal");

  await ensureBrowserIndicFonts();

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const maxWidth = pageWidth - margin * 2;
  let y = 18;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 16) {
      doc.addPage();
      y = 18;
    }
  };

  const drawTextBlock = (
    text: string,
    cfg: {
      fontSizePt?: number;
      bold?: boolean;
      colorRgb?: [number, number, number];
      hexColor?: string;
      indentMm?: number;
      spacingAfterMm?: number;
      italic?: boolean;
    } = {}
  ) => {
    const fontSizePt = cfg.fontSizePt ?? 10;
    const indentMm = cfg.indentMm ?? 0;
    const blockWidth = maxWidth - indentMm;
    const spacingAfter = cfg.spacingAfterMm ?? 3;

    if (INDIC_REGEX.test(text)) {
      const shaped = renderShapedBlockToPng(text, {
        widthMm: blockWidth,
        fontSizePt,
        bold: cfg.bold,
        color: cfg.hexColor ?? "#142230",
        italic: cfg.italic,
      });
      if (shaped) {
        ensureSpace(shaped.heightMm + spacingAfter);
        doc.addImage(
          shaped.dataUrl,
          "PNG",
          margin + indentMm,
          y,
          blockWidth,
          shaped.heightMm
        );
        y += shaped.heightMm + spacingAfter;
        return;
      }

      const isGujarati = /[\u0A80-\u0AFF]/.test(text);
      doc.setFont(isGujarati ? "NotoSansGujarati" : "NotoSansDevanagari", "normal");
    } else {
      doc.setFont("NotoSans", cfg.bold ? "bold" : "normal");
    }

    doc.setFontSize(fontSizePt);
    const [r, g, b] = cfg.colorRgb ?? [20, 34, 48];
    doc.setTextColor(r, g, b);

    const lines = doc.splitTextToSize(text, blockWidth) as string[];
    const lineHeightMm = fontSizePt * 0.48;
    ensureSpace(lines.length * lineHeightMm + spacingAfter);

    for (const line of lines) {
      ensureSpace(lineHeightMm);
      doc.text(line, margin + indentMm, y + fontSizePt * 0.32);
      y += lineHeightMm;
    }
    y += spacingAfter;
  };

  const readiness = calculateReadiness(
    analysis.points,
    analysis.vagueWords,
    analysis.contradictions
  );

  doc.setFillColor(22, 50, 79);
  doc.roundedRect(margin, y - 4, maxWidth, 22, 3, 3, "F");
  doc.setFont("NotoSans", "bold");
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text("ScopeProof — Project Brief", margin + 6, y + 5);

  doc.setFont("NotoSans", "normal");
  doc.setFontSize(9);
  doc.setTextColor(204, 232, 228);
  doc.text(
    `Know what was said. Ask about the rest.   |   Readiness: ${readiness.score}% (${readiness.statusText})`,
    margin + 6,
    y + 12
  );
  y += 24;

  const tplName = PROJECT_TEMPLATES[analysis.template].name;
  const demoTag = analysis.isDemo
    ? analysis.demoLabel ?? "Sample Demo"
    : "Live Verified Session";
  drawTextBlock(
    `Template: ${tplName}   ·   Language: ${analysis.detectedLanguage.toUpperCase()}   ·   Mode: ${demoTag}`,
    {
      fontSizePt: 9,
      colorRgb: [78, 94, 109],
      hexColor: "#4E5E6D",
      spacingAfterMm: 5,
    }
  );

  drawTextBlock("PROJECT BRIEF (CONFIRMED FACTS ONLY)", {
    fontSizePt: 11,
    bold: true,
    colorRgb: [15, 118, 110],
    hexColor: "#0F766E",
    spacingAfterMm: 3,
  });

  for (const meta of BRIEF_FIELD_META) {
    drawTextBlock(meta.label, {
      fontSizePt: 10,
      bold: true,
      colorRgb: [22, 50, 79],
      hexColor: "#16324F",
      spacingAfterMm: 1,
    });
    drawTextBlock(analysis.brief[meta.key], {
      fontSizePt: 9.5,
      indentMm: 2,
      colorRgb: [20, 34, 48],
      hexColor: "#142230",
      spacingAfterMm: 4,
    });
  }

  y += 2;
  drawTextBlock("VERIFIED POINTS & OPEN GAPS", {
    fontSizePt: 11,
    bold: true,
    colorRgb: [15, 118, 110],
    hexColor: "#0F766E",
    spacingAfterMm: 3,
  });

  for (const pt of analysis.points) {
    const statusColor: [number, number, number] =
      pt.label === "Confirmed"
        ? [5, 122, 85]
        : pt.label === "Unclear"
          ? [180, 83, 9]
          : [185, 28, 28];

    const statusHex =
      pt.label === "Confirmed"
        ? "#057A55"
        : pt.label === "Unclear"
          ? "#B45309"
          : "#B91C1C";

    drawTextBlock(
      `[${pt.label.toUpperCase()}] ${CATEGORY_LABELS[pt.category]} — ${pt.title}`,
      {
        fontSizePt: 9.5,
        bold: true,
        colorRgb: statusColor,
        hexColor: statusHex,
        spacingAfterMm: 1,
      }
    );

    drawTextBlock(pt.detail, {
      fontSizePt: 9,
      indentMm: 3,
      spacingAfterMm: pt.quote ? 1 : 3,
    });

    if (pt.quote) {
      drawTextBlock(`Proof quote: "${pt.quote}"`, {
        fontSizePt: 8.5,
        indentMm: 3,
        italic: true,
        colorRgb: [78, 94, 109],
        hexColor: "#4E5E6D",
        spacingAfterMm: 3,
      });
    }
  }

  if (analysis.questions.length > 0) {
    y += 2;
    drawTextBlock(
      `TOP CLIENT QUESTIONS (${options.tone.toUpperCase()} · ${options.channel.toUpperCase()})`,
      {
        fontSizePt: 11,
        bold: true,
        colorRgb: [15, 118, 110],
        hexColor: "#0F766E",
        spacingAfterMm: 3,
      }
    );

    for (const q of analysis.questions) {
      const text = formatQuestionText(
        q,
        options.tone,
        options.channel,
        analysis.detectedLanguage
      );
      drawTextBlock(`${q.rank}. ${text} (${q.impactArea})`, {
        fontSizePt: 9.5,
        bold: true,
        spacingAfterMm: 1,
      });
      drawTextBlock(`Why ask: ${q.impactReason}`, {
        fontSizePt: 8.5,
        indentMm: 4,
        colorRgb: [78, 94, 109],
        hexColor: "#4E5E6D",
        spacingAfterMm: 3,
      });
    }
  }

  return doc;
}

export async function downloadBriefAsPdf(
  analysis: AnalysisData,
  options: PdfExportOptions
): Promise<void> {
  const doc = await buildPdfDocument(analysis, options);
  const blob = doc.output("blob");
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `scopeproof-brief-${analysis.detectedLanguage}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
