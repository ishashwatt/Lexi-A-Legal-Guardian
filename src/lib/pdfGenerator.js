import { PDFDocument, rgb, StandardFonts, degrees } from 'pdf-lib';

function sanitizeWinAnsi(str) {
  return String(str || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '-')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '');
}

export async function generatePDFWithTemplate(documentText, documentTitle, documentType) {
  try {
    const pdfDoc = await PDFDocument.create();

    // Standard A4 dimensions (points)
    const pageWidth = 595.28;
    const pageHeight = 841.89;

    const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const MARGIN_LEFT = 54;
    const MARGIN_RIGHT = 54;
    const MARGIN_TOP = 76;
    const MARGIN_BOTTOM = 68;
    const USABLE_WIDTH = pageWidth - MARGIN_LEFT - MARGIN_RIGHT;

    const EMERALD = rgb(4 / 255, 90 / 255, 56 / 255);
    const TEXT_DARK = rgb(0.14, 0.16, 0.15);
    const TEXT_MUTED = rgb(0.42, 0.46, 0.44);
    const RULE_COLOR = rgb(0.82, 0.85, 0.83);
    const WATERMARK_COLOR = rgb(0.86, 0.90, 0.88);

    const SIZE_TITLE = 17;
    const SIZE_HEADING = 12;
    const SIZE_SUBHEADING = 10.5;
    const SIZE_BODY = 10;
    const LINE_HEIGHT_BODY = 14.5;

    const cleanText = sanitizeWinAnsi(documentText)
      .replace(/^["']+|["']+$/gm, '')
      .replace(/\\n/g, '\n')
      .replace(/\*\*/g, '')
      .replace(/#+\s/g, '')
      .trim();

    const rawLines = cleanText.split('\n');
    const blocks = [];

    const fallbackTitle = sanitizeWinAnsi(documentTitle || documentType || 'LEGAL DOCUMENT').toUpperCase();

    for (let i = 0; i < rawLines.length; i++) {
      const line = rawLines[i].trim();
      if (!line) {
        blocks.push({ type: 'spacer', height: 6 });
        continue;
      }

      if (i === 0 && line === line.toUpperCase() && line.length > 6 && !/^\d/.test(line)) {
        blocks.push({ type: 'title', text: line });
        continue;
      }

      if (/^\d+\.\s+[A-Z\s]{4,}$/.test(line) || (/^[A-Z0-9\s:&,\-]{5,65}$/.test(line) && /[A-Z]/.test(line))) {
        blocks.push({ type: 'heading', text: line });
        continue;
      }

      if (/^\d+\.\d+\s+/.test(line)) {
        blocks.push({ type: 'subheading', text: line });
        continue;
      }

      blocks.push({ type: 'body', text: line });
    }

    if (blocks.length === 0 || blocks[0].type !== 'title') {
      blocks.unshift({ type: 'title', text: fallbackTitle });
    }

    // Build layout lines per page
    const pagesContent = [[]];
    let yCursor = pageHeight - MARGIN_TOP;

    const startNewPage = () => {
      pagesContent.push([]);
      yCursor = pageHeight - MARGIN_TOP;
    };

    for (const block of blocks) {
      if (block.type === 'spacer') {
        yCursor -= block.height;
        continue;
      }

      if (block.type === 'title') {
        const wrapped = wrapText(block.text, USABLE_WIDTH, SIZE_TITLE, boldFont);
        const needed = wrapped.length * 22 + 12;
        if (yCursor - needed < MARGIN_BOTTOM) startNewPage();
        pagesContent[pagesContent.length - 1].push({ type: 'title', lines: wrapped });
        yCursor -= needed;
        continue;
      }

      if (block.type === 'heading') {
        const wrapped = wrapText(block.text, USABLE_WIDTH, SIZE_HEADING, boldFont);
        const needed = wrapped.length * 16 + 16;
        if (yCursor - needed < MARGIN_BOTTOM) startNewPage();
        pagesContent[pagesContent.length - 1].push({ type: 'heading', lines: wrapped });
        yCursor -= needed;
        continue;
      }

      if (block.type === 'subheading') {
        const wrapped = wrapText(block.text, USABLE_WIDTH, SIZE_SUBHEADING, boldFont);
        const needed = wrapped.length * 15 + 8;
        if (yCursor - needed < MARGIN_BOTTOM) startNewPage();
        pagesContent[pagesContent.length - 1].push({ type: 'subheading', lines: wrapped });
        yCursor -= needed;
        continue;
      }

      // Body paragraph — split line by line cleanly so nothing ever clips at the bottom
      const wrapped = wrapText(block.text, USABLE_WIDTH, SIZE_BODY, regularFont);
      for (let i = 0; i < wrapped.length; i++) {
        if (yCursor - LINE_HEIGHT_BODY < MARGIN_BOTTOM) {
          startNewPage();
        }
        pagesContent[pagesContent.length - 1].push({ type: 'bodyLine', text: wrapped[i] });
        yCursor -= LINE_HEIGHT_BODY;
      }
      yCursor -= 5;
      pagesContent[pagesContent.length - 1].push({ type: 'spacer', height: 5 });
    }

    const totalPages = pagesContent.length;

    for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
      const page = pdfDoc.addPage([pageWidth, pageHeight]);

      // Clean white A4 sheet
      page.drawRectangle({
        x: 0,
        y: 0,
        width: pageWidth,
        height: pageHeight,
        color: rgb(1, 1, 1),
      });

      // Subtle Blueprint-style "LEXI" Watermark in Background
      const wmText = 'LEXI';
      const wmSize = 110;
      const wmWidth = boldFont.widthOfTextAtSize(wmText, wmSize);
      page.drawText(wmText, {
        x: (pageWidth - wmWidth * 0.75) / 2,
        y: pageHeight / 2 - 40,
        size: wmSize,
        font: boldFont,
        color: WATERMARK_COLOR,
        opacity: 0.35,
        rotate: degrees(38),
      });

      // Top Header Bar
      page.drawText('LEXI  |  LEGAL DRAFT', {
        x: MARGIN_LEFT,
        y: pageHeight - 38,
        size: 8.5,
        font: boldFont,
        color: EMERALD,
      });

      const pageLabel = `Page ${pageIdx + 1} of ${totalPages}`;
      const pageLabelW = regularFont.widthOfTextAtSize(pageLabel, 8.5);
      page.drawText(pageLabel, {
        x: pageWidth - MARGIN_RIGHT - pageLabelW,
        y: pageHeight - 38,
        size: 8.5,
        font: regularFont,
        color: TEXT_MUTED,
      });

      page.drawLine({
        start: { x: MARGIN_LEFT, y: pageHeight - 46 },
        end: { x: pageWidth - MARGIN_RIGHT, y: pageHeight - 46 },
        thickness: 0.75,
        color: EMERALD,
      });

      // Render Page Content
      let yPos = pageHeight - MARGIN_TOP;
      for (const item of pagesContent[pageIdx]) {
        if (item.type === 'spacer') {
          yPos -= item.height;
        } else if (item.type === 'title') {
          for (const line of item.lines) {
            const w = boldFont.widthOfTextAtSize(line, SIZE_TITLE);
            page.drawText(line, {
              x: Math.max(MARGIN_LEFT, (pageWidth - w) / 2),
              y: yPos,
              size: SIZE_TITLE,
              font: boldFont,
              color: EMERALD,
            });
            yPos -= 22;
          }
          yPos -= 12;
        } else if (item.type === 'heading') {
          yPos -= 6;
          for (const line of item.lines) {
            page.drawText(line, {
              x: MARGIN_LEFT,
              y: yPos,
              size: SIZE_HEADING,
              font: boldFont,
              color: EMERALD,
            });
            yPos -= 16;
          }
          yPos -= 4;
        } else if (item.type === 'subheading') {
          yPos -= 2;
          for (const line of item.lines) {
            page.drawText(line, {
              x: MARGIN_LEFT,
              y: yPos,
              size: SIZE_SUBHEADING,
              font: boldFont,
              color: TEXT_DARK,
            });
            yPos -= 15;
          }
          yPos -= 2;
        } else if (item.type === 'bodyLine') {
          page.drawText(item.text, {
            x: MARGIN_LEFT,
            y: yPos,
            size: SIZE_BODY,
            font: regularFont,
            color: TEXT_DARK,
          });
          yPos -= LINE_HEIGHT_BODY;
        }
      }

      // Bottom AI-Generated Disclaimer Footer
      page.drawLine({
        start: { x: MARGIN_LEFT, y: 46 },
        end: { x: pageWidth - MARGIN_RIGHT, y: 46 },
        thickness: 0.5,
        color: RULE_COLOR,
      });

      page.drawText(
        'AI-Generated Draft: Kindly read carefully and consult a qualified attorney before signing.',
        {
          x: MARGIN_LEFT,
          y: 33,
          size: 8,
          font: regularFont,
          color: TEXT_MUTED,
        }
      );
    }

    return await pdfDoc.save();
  } catch (error) {
    console.error('PDF Error:', error);
    throw error;
  }
}

function wrapText(text, maxWidth, fontSize, font) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(test, fontSize) > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }

  if (line) lines.push(line);
  return lines;
}

export function createPDFBlobUrl(pdfBytes) {
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  return URL.createObjectURL(blob);
}

export function downloadPDF(pdfBytes, filename) {
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
