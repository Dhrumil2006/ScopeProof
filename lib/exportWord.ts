import { BRIEF_FIELD_META } from "@/lib/briefFields";
import { calculateReadiness } from "@/lib/readiness";
import {
  CATEGORY_LABELS,
  formatQuestionText,
  PROJECT_TEMPLATES,
} from "@/lib/templates";
import type { AnalysisData, QuestionChannel, QuestionTone } from "@/types";

export interface WordExportOptions {
  tone: QuestionTone;
  channel: QuestionChannel;
}

async function createWordDocument(
  analysis: AnalysisData,
  options: WordExportOptions
) {
  const {
    BorderStyle,
    Document,
    HeadingLevel,
    Packer,
    Paragraph,
    TextRun,
  } = await import("docx");

  const readiness = calculateReadiness(
    analysis.points,
    analysis.vagueWords,
    analysis.contradictions
  );

  const children = [
    new Paragraph({
      heading: HeadingLevel.TITLE,
      children: [
        new TextRun({
          text: "ScopeProof — Project Brief",
          bold: true,
          color: "16324F",
          font: "Noto Sans",
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 200 },
      border: {
        bottom: {
          style: BorderStyle.SINGLE,
          size: 6,
          color: "0F766E",
        },
      },
      children: [
        new TextRun({
          text: `Know what was said. Ask about the rest.  |  Readiness: ${readiness.score}% (${readiness.statusText})`,
          color: "0F766E",
          size: 20,
          font: "Noto Sans",
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 240 },
      children: [
        new TextRun({
          text: `Template: ${PROJECT_TEMPLATES[analysis.template].name} · Language: ${analysis.detectedLanguage.toUpperCase()} · ${
            analysis.isDemo ? "Sample Demo" : "Verified Live Session"
          }`,
          italics: true,
          size: 18,
          color: "4E5E6D",
        }),
      ],
    }),
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      spacing: { before: 120, after: 120 },
      children: [
        new TextRun({
          text: "Project Brief (Confirmed Details Only)",
          bold: true,
          color: "16324F",
        }),
      ],
    }),
  ];

  for (const meta of BRIEF_FIELD_META) {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 140, after: 60 },
        children: [
          new TextRun({
            text: meta.label,
            bold: true,
            color: "0F766E",
          }),
        ],
      }),
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: analysis.brief[meta.key],
            size: 21,
          }),
        ],
      })
    );
  }

  children.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      spacing: { before: 220, after: 120 },
      children: [
        new TextRun({
          text: "Scope Evidence & Open Gaps",
          bold: true,
          color: "16324F",
        }),
      ],
    })
  );

  for (const pt of analysis.points) {
    const labelColor =
      pt.label === "Confirmed"
        ? "057A55"
        : pt.label === "Unclear"
          ? "B45309"
          : "B91C1C";

    children.push(
      new Paragraph({
        spacing: { before: 100, after: 40 },
        children: [
          new TextRun({
            text: `[${pt.label}] `,
            bold: true,
            color: labelColor,
          }),
          new TextRun({
            text: `${CATEGORY_LABELS[pt.category]} — ${pt.title}`,
            bold: true,
          }),
        ],
      }),
      new Paragraph({
        spacing: { after: pt.quote ? 40 : 120 },
        children: [new TextRun({ text: pt.detail, size: 20 })],
      })
    );

    if (pt.quote) {
      children.push(
        new Paragraph({
          spacing: { after: 120 },
          children: [
            new TextRun({
              text: `Proof quote: "${pt.quote}"`,
              italics: true,
              color: "4E5E6D",
              size: 19,
            }),
          ],
        })
      );
    }
  }

  if (analysis.questions.length > 0) {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 220, after: 120 },
        children: [
          new TextRun({
            text: `Client Questions (${options.tone} · ${options.channel})`,
            bold: true,
            color: "16324F",
          }),
        ],
      })
    );

    for (const q of analysis.questions) {
      const qText = formatQuestionText(
        q,
        options.tone,
        options.channel,
        analysis.detectedLanguage
      );
      children.push(
        new Paragraph({
          spacing: { before: 80, after: 40 },
          children: [
            new TextRun({
              text: `${q.rank}. ${qText} `,
              bold: true,
            }),
            new TextRun({
              text: `(${q.impactArea})`,
              color: "0F766E",
              size: 19,
            }),
          ],
        }),
        new Paragraph({
          spacing: { after: 100 },
          children: [
            new TextRun({
              text: `Impact reason: ${q.impactReason}`,
              color: "4E5E6D",
              size: 19,
            }),
          ],
        })
      );
    }
  }

  return { doc: new Document({ sections: [{ children }] }), Packer };
}

export async function buildWordDocumentBuffer(
  analysis: AnalysisData,
  options: WordExportOptions
): Promise<Uint8Array> {
  const { doc, Packer } = await createWordDocument(analysis, options);
  const buffer = await Packer.toBuffer(doc);
  return new Uint8Array(buffer);
}

export async function downloadBriefAsWord(
  analysis: AnalysisData,
  options: WordExportOptions
): Promise<void> {
  const { doc, Packer } = await createWordDocument(analysis, options);
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `scopeproof-brief-${analysis.detectedLanguage}.docx`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
