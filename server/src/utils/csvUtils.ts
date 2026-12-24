type CsvValue = string | number;

const BYTE_ORDER_MARK = '\uFEFF';

const formatCsvValue = (value: CsvValue) => {
  if (typeof value === 'number') return String(value);

  const text = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;

  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export const toCsv = (rows: CsvValue[][]) =>
  BYTE_ORDER_MARK +
  rows.map((row) => `${row.map(formatCsvValue).join(',')}\r\n`).join('');
