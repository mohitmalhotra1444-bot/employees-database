import writeExcelFile from 'write-excel-file/universal';
import { enrichRecord } from './calculations.js';
import { formatPercent } from './format.js';

export const EXPORT_HEADERS = [
  'Employee Name', 'Date', 'Office Arrival Time', 'Total Allocated Cases',
  'Total Completed Cases', 'Pending Cases', 'Productivity Percentage', 'Attendance Status',
];

// One shared source for both exports, independent of any table filter.
export function buildExportRows(records) {
  return records.map((raw) => {
    const record = enrichRecord(raw);
    return [record.employeeName, record.date, record.arrivalTime, record.allocatedCases,
      record.completedCases, record.pendingCases, formatPercent(record.productivity), record.attendanceStatus];
  });
}

function csvCell(value) {
  let text = String(value ?? '');
  // Neutralize spreadsheet formulas while retaining normal names and numeric values.
  if (typeof value === 'string' && /^[\s\u0000-\u001f]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function createCsv(records) {
  return '\ufeff' + [EXPORT_HEADERS, ...buildExportRows(records)]
    .map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

export async function createExcel(records) {
  return writeExcelFile([EXPORT_HEADERS, ...buildExportRows(records)], {
    sheet: 'Employee Records',
    columns: EXPORT_HEADERS.map(() => ({ width: 23 })),
  }).toBlob();
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Allow the browser time to start the download before releasing the URL.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadCsv(records) {
  downloadBlob(new Blob([createCsv(records)], { type: 'text/csv;charset=utf-8' }), 'Employee_Productivity_Report.csv');
}

export async function downloadExcel(records) {
  downloadBlob(await createExcel(records), 'Employee_Productivity_Report.xlsx');
}
