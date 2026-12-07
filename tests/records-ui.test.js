import { test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { createServer } from 'vite';
import { useRecords } from '../src/hooks/useRecords.js';
import { summarizeRecords } from '../src/utils/calculations.js';

// Exercise the actual records page, including the confirmation and download buttons.
test('records page searches live, exports unfiltered data and confirms targeted deletion', async () => {
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
  const originalWindow = global.window, originalDocument = global.document, originalURL = global.URL;
  const data = new Map(); const downloads = []; let confirmResult = false; let state;
  global.window = {
    localStorage: { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) },
    addEventListener() {}, removeEventListener() {}, confirm: () => confirmResult,
  };
  global.URL = class extends originalURL { static createObjectURL(blob) { downloads.push({ blob }); return 'blob:test'; } static revokeObjectURL() {} };
  global.document = { body: { appendChild() {} }, createElement() { return { click() { downloads.at(-1).filename = this.download; }, remove() {} }; } };
  let renderer;
  try {
    const { default: RecordsPage } = await vite.ssrLoadModule('/src/pages/RecordsPage.jsx');
    function Harness() { state = useRecords(); return React.createElement(RecordsPage, { records: state.records, onDeleteRecord: state.deleteRecord }); }
    await act(async () => { renderer = TestRenderer.create(React.createElement(Harness)); });
    await act(async () => {
      state.addRecord({ employeeName: 'Alpha', date: '2024-01-01', arrivalTime: '09:30', allocatedCases: '10', completedCases: '8' });
      state.addRecord({ employeeName: 'Beta', date: '2024-01-01', arrivalTime: '09:31', allocatedCases: '5', completedCases: '2' });
    });
    const search = () => renderer.root.findByProps({ id: 'employee-search' });
    const buttons = () => renderer.root.findAllByType('button');
    const button = (text) => buttons().find((node) => node.children.includes(text));
    await act(async () => search().props.onChange({ target: { value: 'aLP' } }));
    assert.equal(renderer.root.findAllByType('tbody')[0].findAllByType('tr').length, 1);
    await act(async () => button('Download CSV').props.onClick());
    await act(async () => { await button('Download Excel').props.onClick(); });
    assert.deepEqual(downloads.map((x) => x.filename), ['Employee_Productivity_Report.csv', 'Employee_Productivity_Report.xlsx']);
    const csv = await downloads[0].blob.text();
    assert.ok(csv.includes('Alpha') && csv.includes('Beta'));
    await act(async () => buttons().find((node) => node.props['aria-label']?.includes('Alpha')).props.onClick());
    assert.equal(state.records.length, 2); // cancelled
    confirmResult = true;
    await act(async () => buttons().find((node) => node.props['aria-label']?.includes('Alpha')).props.onClick());
    assert.deepEqual(summarizeRecords(state.records), { totalRecords: 1, totalAllocated: 5, totalCompleted: 2, totalPending: 3, totalLate: 1, overallProductivity: 40 });
    assert.equal(JSON.parse([...data.values()][0])[0].employeeName, 'Beta');
    assert.ok(JSON.stringify(renderer.toJSON()).includes('No employees found'));
    await act(async () => search().props.onChange({ target: { value: '' } }));
    assert.equal(renderer.root.findAllByType('tbody')[0].findAllByType('tr').length, 1);
  } finally {
    if (renderer) act(() => renderer.unmount());
    await vite.close();
    global.window = originalWindow; global.document = originalDocument; global.URL = originalURL;
  }
});
