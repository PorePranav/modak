import { join } from 'node:path';
import PDFDocument from 'pdfkit';

import { STORE_NAME } from '../config/store.config';
import type { Prisma } from '../generated/prisma/client';

export const REGULAR_FONT = join(
  process.cwd(),
  'assets/fonts/Mukta-Regular.ttf',
);
export const BOLD_FONT = join(process.cwd(), 'assets/fonts/Mukta-Bold.ttf');

export const PAGE_MARGIN = 40;
export const PAGE_WIDTH = 595.28 - PAGE_MARGIN * 2;
const PAGE_BOTTOM = 841.89 - PAGE_MARGIN;
const CELL_PADDING = 5;

export const TEXT_COLOR = '#222222';
export const MUTED_COLOR = '#666666';
const LINE_COLOR = '#cccccc';

type PdfColumn = {
  label: string;
  width: number;
  align: 'left' | 'right';
};

export const formatMoney = (amount: Prisma.Decimal | number) =>
  new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount));

export const formatDate = (date: Date) =>
  new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);

export const collectPdf = (doc: PDFKit.PDFDocument) => {
  const chunks: Buffer[] = [];

  return new Promise<Buffer>((resolve, reject) => {
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });
};

export const createPdf = (info: { Title: string; CreationDate?: Date }) => {
  const doc = new PDFDocument({
    size: 'A4',
    margin: PAGE_MARGIN,
    font: REGULAR_FONT,
    lang: 'en-IN',
    info: { Author: STORE_NAME, ...info },
  });

  const finished = collectPdf(doc);

  const write = (
    text: string,
    {
      x = PAGE_MARGIN,
      y = doc.y,
      width = PAGE_WIDTH,
      size = 9,
      bold = false,
      color = TEXT_COLOR,
      align = 'left' as 'left' | 'right',
    } = {},
  ) =>
    doc
      .font(bold ? BOLD_FONT : REGULAR_FONT)
      .fontSize(size)
      .fillColor(color)
      .text(text, x, y, { width, align });

  const drawLine = (y: number) =>
    doc
      .moveTo(PAGE_MARGIN, y)
      .lineTo(PAGE_MARGIN + PAGE_WIDTH, y)
      .lineWidth(0.75)
      .strokeColor(LINE_COLOR)
      .stroke();

  const startPageIfNeeded = (height: number) => {
    if (doc.y + height <= PAGE_BOTTOM) return false;

    doc.addPage();

    return true;
  };

  const drawTable = (
    columns: readonly PdfColumn[],
    rows: string[][],
    size = 8.5,
  ) => {
    const drawRow = (cells: string[], bold = false) => {
      doc.font(bold ? BOLD_FONT : REGULAR_FONT).fontSize(size);

      const height =
        Math.max(
          ...cells.map((cell, index) =>
            doc.heightOfString(cell, {
              width: columns[index].width - CELL_PADDING * 2,
            }),
          ),
        ) +
        CELL_PADDING * 2;
      const top = doc.y;
      let x = PAGE_MARGIN;

      cells.forEach((cell, index) => {
        const { width, align } = columns[index];

        write(cell, {
          x: x + CELL_PADDING,
          y: top + CELL_PADDING,
          width: width - CELL_PADDING * 2,
          size,
          bold,
          align,
        });
        x += width;
      });

      drawLine(top + height);
      doc.y = top + height;
    };

    const drawHeader = () => {
      drawLine(doc.y);
      drawRow(
        columns.map(({ label }) => label),
        true,
      );
    };

    drawHeader();

    for (const row of rows) {
      if (startPageIfNeeded(45)) drawHeader();

      drawRow(row);
    }
  };

  const finish = () => {
    doc.end();

    return finished;
  };

  return { doc, write, drawLine, startPageIfNeeded, drawTable, finish };
};
