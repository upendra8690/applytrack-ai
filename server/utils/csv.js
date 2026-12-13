// Builds RFC 4180 CSV text. Values that a spreadsheet would run as a formula (starting with =, +, - or @)
// get a leading apostrophe, so an exported file cannot execute anything when it is opened (CSV injection).
const FORMULA_START = /^[=+\-@\t\r]/;

export function csvCell(value) {
  if (value === null || value === undefined) return '';
  let text = value instanceof Date ? value.toISOString() : String(value);
  if (FORMULA_START.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

// columns: [{ header, value: (row) => any }]
export function toCsv(rows, columns) {
  const lines = [columns.map((column) => csvCell(column.header)).join(',')];
  for (const row of rows) {
    lines.push(columns.map((column) => csvCell(column.value(row))).join(','));
  }
  // The byte order mark makes Excel read the file as UTF-8, so names like "Café" display correctly.
  return `\uFEFF${lines.join('\r\n')}\r\n`;
}
