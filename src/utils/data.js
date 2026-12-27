import { MAX_DATASETS, MAX_POINTS } from '../constants';

export function parseCsv(text) {
  const rows = [];
  let field = '';
  let row = [];
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"' && quoted && next === '"') {
      field += '"';
      i += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === ',' && !quoted) {
      row.push(field.trim());
      field = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && next === '\n') i += 1;
      row.push(field.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      field = '';
    } else {
      field += char;
    }
  }

  row.push(field.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

export function makeDataset(rows, columnCount) {
  if (rows.length < 2) throw new Error('CSV must include a header row and at least one data row.');
  if (!Number.isInteger(columnCount) || columnCount < 1 || columnCount > MAX_DATASETS) {
    throw new Error(`Specify a column count from 1 to ${MAX_DATASETS}.`);
  }

  const trimmed = rows.map((row) => row.slice(0, columnCount));
  const invalidRow = trimmed.findIndex((row) => row.length !== columnCount || row.some((cell) => cell === undefined));
  if (invalidRow !== -1) throw new Error(`Row ${invalidRow + 1} does not match the specified column count.`);

  const headers = trimmed[0].map((header, index) => header || `Column ${index + 1}`);
  const dataRows = trimmed.slice(1);
  if (dataRows.length > MAX_POINTS) throw new Error(`CSV has ${dataRows.length} rows. Import at most ${MAX_POINTS} data points.`);

  const records = dataRows.map((row, rowIndex) => {
    const record = { id: rowIndex + 1 };
    headers.forEach((header, index) => {
      const raw = row[index] ?? '';
      const numeric = Number(raw);
      record[header] = raw !== '' && Number.isFinite(numeric) ? numeric : raw;
    });
    return record;
  });

  const hasNumericColumn = headers.some((header) => records.some((record) => typeof record[header] === 'number'));
  if (!hasNumericColumn) throw new Error('CSV must include at least one numeric column for statistical analysis.');

  return { headers, records };
}
