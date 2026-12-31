// Zero-dependency, pure TypeScript PDF 1.4 summary generator for VELTOR Client Onboarding.
// Loaded exclusively inside the lazy OnboardingPage chunk (0 KB impact on the main website).
// Uses WinAnsiEncoding with standard Helvetica / Helvetica-Bold fonts so German umlauts (ÄÖÜäöüß),
// EUR (€), section (§), en-dash (–), and middle-dot (·) render cleanly across all PDF viewers.

export interface OnboardingPdfSection {
  title: string;
  entries: Array<{ label: string; value: string }>;
}

export interface OnboardingPdfInput {
  lang: 'de' | 'en';
  referenceId: string;
  companyName: string;
  submittedAt: string;
  sections: OnboardingPdfSection[];
}

// Unicode code points mapped to Windows-1252 (WinAnsiEncoding) bytes 0x80..0x9F
const WIN_ANSI_EXTRA: Record<number, number> = {
  0x20ac: 0x80, // €
  0x201a: 0x82, // ‚
  0x0192: 0x83, // ƒ
  0x201e: 0x84, // „
  0x2026: 0x85, // …
  0x2020: 0x86, // †
  0x2021: 0x87, // ‡
  0x02c6: 0x88, // ˆ
  0x2030: 0x89, // ‰
  0x0160: 0x8a, // Š
  0x2039: 0x8b, // ‹
  0x0152: 0x8c, // Œ
  0x017d: 0x8e, // Ž
  0x2018: 0x91, // ‘
  0x2019: 0x92, // ’
  0x201c: 0x93, // “
  0x201d: 0x94, // ”
  0x2022: 0x95, // •
  0x2013: 0x96, // –
  0x2014: 0x97, // —
  0x02dc: 0x98, // ˜
  0x2122: 0x99, // ™
  0x0161: 0x9a, // š
  0x203a: 0x9b, // ›
  0x0153: 0x9c, // œ
  0x017e: 0x9e, // ž
  0x0178: 0x9f, // Ÿ
};

/**
 * Encodes a Unicode string as a PDF literal string using WinAnsiEncoding octal escapes
 * for non-ASCII bytes (>= 0x80), guaranteeing byte-accurate rendering in every PDF viewer.
 */
function encodePdfWinAnsiString(text: string): string {
  let out = '(';
  for (const ch of text) {
    const cp = ch.codePointAt(0) ?? 32;
    let byte: number | null = null;
    if (cp >= 0x20 && cp <= 0x7e) {
      byte = cp;
    } else if (cp >= 0xa0 && cp <= 0xff) {
      byte = cp;
    } else if (WIN_ANSI_EXTRA[cp] !== undefined) {
      byte = WIN_ANSI_EXTRA[cp];
    } else if (cp === 0x09) {
      byte = 0x20;
    }

    if (byte === null) {
      // Safe ASCII fallback for rare characters outside WinAnsi
      out += '?';
      continue;
    }

    if (byte === 0x28 || byte === 0x29 || byte === 0x5c) {
      out += `\\${String.fromCharCode(byte)}`;
    } else if (byte >= 0x20 && byte <= 0x7e) {
      out += String.fromCharCode(byte);
    } else {
      out += `\\${byte.toString(8).padStart(3, '0')}`;
    }
  }
  out += ')';
  return out;
}

function wrapText(text: string, maxChars: number): string[] {
  const paragraphs = text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((p) => p.trim());

  const lines: string[] = [];
  for (const para of paragraphs) {
    if (!para) {
      continue;
    }
    const words = para.split(/\s+/);
    let current = '';
    for (const word of words) {
      if (word.length > maxChars) {
        if (current) {
          lines.push(current);
          current = '';
        }
        for (let i = 0; i < word.length; i += maxChars) {
          lines.push(word.slice(i, i + maxChars));
        }
        continue;
      }
      const next = current ? `${current} ${word}` : word;
      if (next.length > maxChars) {
        if (current) lines.push(current);
        current = word;
      } else {
        current = next;
      }
    }
    if (current) lines.push(current);
  }
  return lines.length > 0 ? lines : ['-'];
}

function asciiToBytes(str: string): Uint8Array {
  const arr = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) {
    arr[i] = str.charCodeAt(i) & 0xff;
  }
  return arr;
}

/**
 * Generates a clean multi-page A4 PDF (595.28 x 841.89 pt) styled in VELTOR Basalt & Brass.
 */
export function generateOnboardingSummaryPdf(input: OnboardingPdfInput): Uint8Array {
  const isDe = input.lang === 'de';
  const PAGE_W = 595.28;
  const PAGE_H = 841.89;
  const MARGIN_X = 46;
  const CONTENT_W = PAGE_W - MARGIN_X * 2;
  const BOTTOM_LIMIT = 58;

  const pages: string[][] = [];
  let ops: string[] = [];
  let y = PAGE_H - 46;

  const drawText = (
    text: string,
    x: number,
    yPos: number,
    font: 'F1' | 'F2',
    size: number,
    rgb: [number, number, number]
  ) => {
    ops.push(
      `BT /${font} ${size} Tf ${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} rg 1 0 0 1 ${x.toFixed(2)} ${yPos.toFixed(2)} Tm ${encodePdfWinAnsiString(text)} Tj ET`
    );
  };

  const drawRect = (
    x: number,
    yBottom: number,
    w: number,
    h: number,
    rgb: [number, number, number]
  ) => {
    ops.push(
      `${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} rg ${x.toFixed(2)} ${yBottom.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`
    );
  };

  const drawLine = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    width: number,
    rgb: [number, number, number]
  ) => {
    ops.push(
      `${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} RG ${width.toFixed(2)} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`
    );
  };

  const BASALT: [number, number, number] = [0.078, 0.094, 0.11]; // #14181C
  const BRASS: [number, number, number] = [0.776, 0.631, 0.357]; // #C6A15B
  const BRASS_INK: [number, number, number] = [0.459, 0.337, 0.106]; // #75561B
  const INK: [number, number, number] = [0.098, 0.11, 0.129];
  const BODY: [number, number, number] = [0.24, 0.27, 0.31];
  const MUTED: [number, number, number] = [0.42, 0.45, 0.5];
  const IVORY_BAR: [number, number, number] = [0.953, 0.941, 0.918];
  const RULE: [number, number, number] = [0.83, 0.81, 0.77];
  const WHITE: [number, number, number] = [0.98, 0.98, 0.97];

  const startNewPage = (isFirst: boolean) => {
    if (ops.length > 0) {
      pages.push(ops);
    }
    ops = [];
    if (isFirst) {
      // Top Basalt Header Plaque + Satin Brass Rule
      drawRect(0, PAGE_H - 112, PAGE_W, 112, BASALT);
      drawRect(0, PAGE_H - 116, PAGE_W, 4, BRASS);

      drawText('VELTOR', MARGIN_X, PAGE_H - 42, 'F2', 14, BRASS);
      drawText(
        isDe ? 'PROJEKT-ONBOARDING · ZUSAMMENFASSUNG' : 'CLIENT PROJECT ONBOARDING · SUMMARY',
        MARGIN_X + 66,
        PAGE_H - 41,
        'F1',
        9,
        WHITE
      );

      const title = input.companyName.trim() || (isDe ? 'Kundenprojekt' : 'Client Project');
      drawText(title.slice(0, 62), MARGIN_X, PAGE_H - 72, 'F2', 18, WHITE);

      const metaLine = isDe
        ? `Referenz-ID: ${input.referenceId}   ·   Übermittelt am: ${input.submittedAt}   ·   info@veltorweb.com`
        : `Reference ID: ${input.referenceId}   ·   Submitted: ${input.submittedAt}   ·   info@veltorweb.com`;
      drawText(metaLine, MARGIN_X, PAGE_H - 96, 'F1', 8.5, [0.82, 0.84, 0.86]);

      y = PAGE_H - 142;
    } else {
      drawRect(0, PAGE_H - 36, PAGE_W, 36, BASALT);
      drawRect(0, PAGE_H - 38, PAGE_W, 2, BRASS);
      drawText(
        `VELTOR · ${input.companyName.trim().slice(0, 44)} · ${input.referenceId}`,
        MARGIN_X,
        PAGE_H - 22,
        'F1',
        8.5,
        WHITE
      );
      y = PAGE_H - 64;
    }
  };

  const ensureSpace = (neededHeight: number) => {
    if (y - neededHeight < BOTTOM_LIMIT) {
      startNewPage(false);
    }
  };

  startNewPage(true);

  const LABEL_W = 165;
  const VALUE_X = MARGIN_X + LABEL_W + 10;
  const VALUE_MAX_CHARS = 58;
  const LABEL_MAX_CHARS = 27;

  for (const section of input.sections) {
    const visibleEntries = section.entries.filter((e) => e.value.trim().length > 0);
    if (visibleEntries.length === 0) continue;

    ensureSpace(48);
    // Section header strip
    drawRect(MARGIN_X, y - 20, CONTENT_W, 22, IVORY_BAR);
    drawLine(MARGIN_X, y - 20, MARGIN_X + CONTENT_W, y - 20, 1, BASALT);
    drawText(section.title.toUpperCase(), MARGIN_X + 8, y - 13, 'F2', 9.5, BRASS_INK);
    y -= 32;

    for (const entry of visibleEntries) {
      const labelLines = wrapText(entry.label, LABEL_MAX_CHARS);
      const valueLines = wrapText(entry.value, VALUE_MAX_CHARS);
      const rowLines = Math.max(labelLines.length, valueLines.length);
      const rowHeight = rowLines * 13 + 9;

      ensureSpace(rowHeight + 6);

      for (let i = 0; i < labelLines.length; i++) {
        drawText(labelLines[i], MARGIN_X + 4, y - i * 13, 'F2', 8.5, INK);
      }
      for (let i = 0; i < valueLines.length; i++) {
        drawText(valueLines[i], VALUE_X, y - i * 13, 'F1', 9, BODY);
      }

      const dividerY = y - rowLines * 13 + 4;
      drawLine(MARGIN_X, dividerY, MARGIN_X + CONTENT_W, dividerY, 0.5, RULE);
      y -= rowHeight;
    }

    y -= 10;
  }

  if (ops.length > 0) {
    pages.push(ops);
  }

  // Stamp footer + page numbers onto every page
  const totalPages = pages.length;
  for (let p = 0; p < totalPages; p++) {
    const pageOps = pages[p];
    const footerY = 28;
    pageOps.push(
      `${RULE[0].toFixed(3)} ${RULE[1].toFixed(3)} ${RULE[2].toFixed(3)} RG 0.6 w ${MARGIN_X.toFixed(2)} ${(footerY + 12).toFixed(2)} m ${(MARGIN_X + CONTENT_W).toFixed(2)} ${(footerY + 12).toFixed(2)} l S`
    );
    const leftFooter = isDe
      ? 'VELTOR · Ante Katic · Vertrauliche Projekt-Zusammenfassung · www.veltorcore.com'
      : 'VELTOR · Ante Katic · Confidential Onboarding Summary · www.veltorcore.com';
    const rightFooter = isDe ? `Seite ${p + 1} von ${totalPages}` : `Page ${p + 1} of ${totalPages}`;
    pageOps.push(
      `BT /F1 8 Tf ${MUTED[0].toFixed(3)} ${MUTED[1].toFixed(3)} ${MUTED[2].toFixed(3)} rg 1 0 0 1 ${MARGIN_X.toFixed(2)} ${footerY.toFixed(2)} Tm ${encodePdfWinAnsiString(leftFooter)} Tj ET`
    );
    pageOps.push(
      `BT /F1 8 Tf ${MUTED[0].toFixed(3)} ${MUTED[1].toFixed(3)} ${MUTED[2].toFixed(3)} rg 1 0 0 1 ${(PAGE_W - MARGIN_X - 56).toFixed(2)} ${footerY.toFixed(2)} Tm ${encodePdfWinAnsiString(rightFooter)} Tj ET`
    );
  }

  // Assemble valid PDF 1.4 objects
  // 1: Catalog, 2: Pages, 3: Helvetica (F1), 4: Helvetica-Bold (F2),
  // then per page: (5 + 2*i) = Page object, (6 + 2*i) = Content stream
  const objects: string[] = [];
  const pageObjNumbers: number[] = [];
  for (let i = 0; i < totalPages; i++) {
    pageObjNumbers.push(5 + i * 2);
  }

  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjNumbers.map((n) => `${n} 0 R`).join(' ')}] /Count ${totalPages} >>\nendobj\n`
  );
  objects.push(
    '3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n'
  );
  objects.push(
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n'
  );

  for (let i = 0; i < totalPages; i++) {
    const pageNum = 5 + i * 2;
    const contentNum = 6 + i * 2;
    const stream = pages[i].join('\n');
    objects.push(
      `${pageNum} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W.toFixed(2)} ${PAGE_H.toFixed(2)}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentNum} 0 R >>\nendobj\n`
    );
    objects.push(
      `${contentNum} 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`
    );
  }

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return asciiToBytes(pdf);
}
