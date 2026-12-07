import { test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { useRecords } from '../src/hooks/useRecords.js';
import { summarizeRecords } from '../src/utils/calculations.js';
import { STORAGE_KEY } from '../src/constants.js';

const empty = { totalRecords: 0, totalAllocated: 0, totalCompleted: 0, totalPending: 0, totalLate: 0, overallProductivity: null };

test('add and delete immediately recalculate all six dashboard statistics and persist', () => {
  const data = new Map();
  global.window = {
    localStorage: { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) },
    addEventListener() {}, removeEventListener() {},
  };
  let state;
  function Harness() { state = useRecords(); return null; }
  let renderer;
  act(() => { renderer = TestRenderer.create(React.createElement(Harness)); });
  assert.deepEqual(summarizeRecords(state.records), empty);
  let first, second;
  act(() => { first = state.addRecord({ employeeName: 'Employee', date: '2024-01-01', arrivalTime: '09:30', allocatedCases: '10', completedCases: '7' }); });
  assert.deepEqual(summarizeRecords(state.records), { totalRecords: 1, totalAllocated: 10, totalCompleted: 7, totalPending: 3, totalLate: 0, overallProductivity: 70 });
  act(() => { second = state.addRecord({ employeeName: 'Employee', date: '2024-01-02', arrivalTime: '09:31', allocatedCases: '5', completedCases: '2' }); });
  assert.deepEqual(summarizeRecords(state.records), { totalRecords: 2, totalAllocated: 15, totalCompleted: 9, totalPending: 6, totalLate: 1, overallProductivity: 60 });
  assert.equal(JSON.parse(data.get(STORAGE_KEY)).length, 2);
  assert.throws(() => act(() => state.addRecord({ employeeName: '', date: '', arrivalTime: '', allocatedCases: '-1', completedCases: '0' })), /Invalid record/);
  assert.equal(state.records.length, 2);
  act(() => state.deleteRecord(first.id));
  assert.deepEqual(summarizeRecords(state.records), { totalRecords: 1, totalAllocated: 5, totalCompleted: 2, totalPending: 3, totalLate: 1, overallProductivity: 40 });
  assert.equal(JSON.parse(data.get(STORAGE_KEY))[0].id, second.id);
  act(() => renderer.unmount());
  act(() => { renderer = TestRenderer.create(React.createElement(Harness)); });
  assert.equal(state.records.length, 1);
  assert.equal(state.records[0].id, second.id);
  act(() => state.deleteRecord(second.id));
  assert.deepEqual(summarizeRecords(state.records), empty);
  assert.deepEqual(JSON.parse(data.get(STORAGE_KEY)), []);
  act(() => state.addRecord({ employeeName: 'Employee', date: '2024-01-03', arrivalTime: '12:00', allocatedCases: '0', completedCases: '0' }));
  assert.deepEqual(summarizeRecords(state.records), { ...empty, totalRecords: 1, totalLate: 1 });
  act(() => renderer.unmount());
  delete global.window;
});
