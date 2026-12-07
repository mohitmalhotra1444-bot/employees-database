import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unzipSync, strFromU8 } from 'fflate';
import { searchRecords } from '../src/utils/searchRecords.js';
import { buildExportRows, createCsv, createExcel, downloadCsv, downloadExcel, EXPORT_HEADERS } from '../src/utils/recordExport.js';

const records = [
  { id: '1', employeeName: 'A, "B"\nJones', date: '2024-01-01', arrivalTime: '09:30', allocatedCases: 3, completedCases: 2 },
  { id: '2', employeeName: 'Other', date: '2024-01-02', arrivalTime: '09:31', allocatedCases: 0, completedCases: 0 },
  { id: '3', employeeName: '=danger', date: '2024-01-03', arrivalTime: '10:00', allocatedCases: 10, completedCases: 7 },
];

test('live search matches names case-insensitively and clear restores all', () => {
  assert.equal(searchRecords(records, ' JoNEs ')[0].id, '1');
  assert.deepEqual(searchRecords(records, 'not found'), []);
  assert.equal(searchRecords(records, '').length, 3);
  assert.equal(searchRecords(records, '  ').length, 3);
});

test('CSV exports every row with escaping, calculated fields and formula protection', () => {
  const csv = createCsv(records);
  assert.ok(csv.startsWith('\ufeff"Employee Name","Date"'));
  assert.match(csv, /"A, ""B""\nJones"/);
  assert.match(csv, /"3","2","1","66\.67%","On Time"/);
  assert.match(csv, /"0","0","0","N\/A","Late"/);
  assert.ok(csv.includes('"\'=danger"'));
  assert.equal(buildExportRows(records).length, 3);
  assert.equal(createCsv([]).trim().split('\r\n').length, 1);
});

test('Excel output is a real XLSX ZIP containing all headers and record data', async () => {
  const blob = await createExcel(records);
  const zip = unzipSync(new Uint8Array(await blob.arrayBuffer()));
  assert.ok(zip['[Content_Types].xml']);
  const worksheet = strFromU8(zip['xl/worksheets/sheet1.xml']);
  const strings = zip['xl/sharedStrings.xml'] ? strFromU8(zip['xl/sharedStrings.xml']) : '';
  const content = worksheet + strings;
  for (const name of EXPORT_HEADERS) assert.ok(content.includes(name), name);
  assert.ok(content.includes('Jones'));
  assert.ok(content.includes('Other'));
  assert.ok(content.includes('66.67%'));
  assert.ok(content.includes('N/A'));
  assert.doesNotMatch(worksheet, /<f[ >]/); // names are text, not formulas
  const emptyZip = unzipSync(new Uint8Array(await (await createExcel([])).arrayBuffer()));
  assert.ok(emptyZip['xl/worksheets/sheet1.xml']);
});

test('download actions produce correctly named CSV and XLSX blobs', async () => {
  const captured = [];
  const originalUrl = global.URL;
  const originalDocument = global.document;
  global.URL = { createObjectURL: (blob) => { captured.push({ blob }); return 'blob:test'; }, revokeObjectURL() {} };
  global.document = { body: { appendChild() {} }, createElement: () => ({ click() { captured.at(-1).filename = this.download; }, remove() {} }) };
  try {
    downloadCsv(records);
    await downloadExcel(records);
    assert.equal(captured[0].filename, 'Employee_Productivity_Report.csv');
    assert.equal(captured[1].filename, 'Employee_Productivity_Report.xlsx');
    assert.ok((await captured[0].blob.text()).includes('Other'));
    assert.ok(unzipSync(new Uint8Array(await captured[1].blob.arrayBuffer()))['[Content_Types].xml']);
  } finally { global.URL = originalUrl; global.document = originalDocument; }
});
