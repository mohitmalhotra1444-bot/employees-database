import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getPendingCases, getProductivity, getAttendanceStatus, isLowProductivity, summarizeRecords, summarizeByEmployee } from '../src/utils/calculations.js';
import { formatPercent } from '../src/utils/format.js';
import { validateRecordForm } from '../src/utils/validation.js';

const valid = { employeeName: 'Test Person', date: '2024-01-01', arrivalTime: '09:30', allocatedCases: '10', completedCases: '7' };
test('case calculations, precision, and zero denominator', () => {
  assert.equal(getPendingCases(10, 7), 3);
  assert.equal(getProductivity(10, 7), 70);
  assert.equal(formatPercent(getProductivity(3, 2)), '66.67%');
  assert.equal(getProductivity(0, 0), null);
  assert.equal(formatPercent(getProductivity(0, 0)), 'N/A');
});
test('performance threshold uses unrounded value', () => {
  assert.equal(isLowProductivity(69.999), true);
  assert.equal(isLowProductivity(70), false);
  assert.equal(isLowProductivity(null), false);
  assert.equal(isLowProductivity(0), true);
});
test('attendance uses 24-hour comparison', () => {
  for (const time of ['00:00', '09:29', '09:30']) assert.equal(getAttendanceStatus(time), 'On Time');
  for (const time of ['09:31', '12:00', '23:59']) assert.equal(getAttendanceStatus(time), 'Late');
});
test('validation rejects invalid records', () => {
  assert.deepEqual(validateRecordForm(valid), {});
  for (const [field, value] of [['employeeName','  '], ['date',''], ['date','2024-02-30'], ['arrivalTime',''], ['arrivalTime','24:00'], ['allocatedCases',''], ['allocatedCases','-1'], ['allocatedCases','1.5'], ['completedCases','-1'], ['completedCases','1.5'], ['completedCases','11']]) {
    assert.ok(validateRecordForm({ ...valid, [field]: value })[field], `${field}: ${value}`);
  }
  assert.deepEqual(validateRecordForm({ ...valid, allocatedCases: '0', completedCases: '0' }), {});
});
test('aggregate calculations update from raw records', () => {
  const records = [ { ...valid, allocatedCases: 10, completedCases: 7 }, { ...valid, arrivalTime: '09:31', allocatedCases: 0, completedCases: 0 } ];
  assert.deepEqual(summarizeRecords(records), { totalRecords: 2, totalAllocated: 10, totalCompleted: 7, totalPending: 3, totalLate: 1, overallProductivity: 70 });
  assert.equal(summarizeRecords([]).overallProductivity, null);
  assert.equal(summarizeByEmployee([records[1]])[0].productivity, null);
});
