// Derived metrics. Pending cases, productivity and attendance status are never
// stored: they are always computed from the raw record, so they stay consistent
// when records are later edited or deleted.
import { OFFICE_START_TIME } from '../constants.js';

export const ATTENDANCE_STATUS = {
  ON_TIME: 'On Time',
  LATE: 'Late',
};

export function timeToMinutes(hhmm) {
  const [hours, minutes] = hhmm.split(':').map(Number);
  return hours * 60 + minutes;
}

const OFFICE_START_MINUTES = timeToMinutes(OFFICE_START_TIME);

// Return the unrounded value so threshold comparisons remain accurate.
export function percentage(part, whole) {
  const denominator = Number(whole);
  if (!Number.isFinite(denominator) || denominator <= 0) return null;
  return (Number(part) / denominator) * 100;
}

export function getAttendanceStatus(arrivalTime) {
  return timeToMinutes(arrivalTime) > OFFICE_START_MINUTES
    ? ATTENDANCE_STATUS.LATE
    : ATTENDANCE_STATUS.ON_TIME;
}

export function getPendingCases(allocatedCases, completedCases) {
  return Number(allocatedCases) - Number(completedCases);
}

export function isLowProductivity(productivity) {
  return productivity !== null && Number.isFinite(productivity) && productivity < 70;
}

export function getProductivity(allocatedCases, completedCases) {
  return percentage(completedCases, allocatedCases);
}

// Adds derived fields to a raw record. Safe to call more than once.
export function enrichRecord(record) {
  return {
    ...record,
    pendingCases: getPendingCases(record.allocatedCases, record.completedCases),
    productivity: getProductivity(record.allocatedCases, record.completedCases),
    attendanceStatus: getAttendanceStatus(record.arrivalTime),
  };
}

// Latest date first; within a day, earlier arrivals first.
export function sortRecords(records) {
  return [...records].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return a.arrivalTime.localeCompare(b.arrivalTime);
  });
}

export function summarizeRecords(records) {
  const totals = {
    totalRecords: records.length,
    totalAllocated: 0,
    totalCompleted: 0,
    totalPending: 0,
    totalLate: 0,
  };

  records.forEach((raw) => {
    const record = enrichRecord(raw);
    totals.totalAllocated += record.allocatedCases;
    totals.totalCompleted += record.completedCases;
    totals.totalPending += record.pendingCases;
    if (record.attendanceStatus === ATTENDANCE_STATUS.LATE) totals.totalLate += 1;
  });

  totals.overallProductivity = getProductivity(totals.totalAllocated, totals.totalCompleted);
  return totals;
}

// Groups records by a key and sums the metrics for each group.
function groupRecords(records, getGroup) {
  const groups = new Map();

  records.forEach((raw) => {
    const record = enrichRecord(raw);
    const { id, label } = getGroup(record);

    if (!groups.has(id)) {
      groups.set(id, {
        id,
        label,
        records: 0,
        allocated: 0,
        completed: 0,
        pending: 0,
        late: 0,
      });
    }

    const group = groups.get(id);
    group.records += 1;
    group.allocated += record.allocatedCases;
    group.completed += record.completedCases;
    group.pending += record.pendingCases;
    if (record.attendanceStatus === ATTENDANCE_STATUS.LATE) group.late += 1;
  });

  return [...groups.values()].map((group) => ({
    ...group,
    productivity: getProductivity(group.allocated, group.completed),
  }));
}

export function summarizeByEmployee(records) {
  return groupRecords(records, (record) => {
    const label = record.employeeName.trim();
    return { id: label.toLowerCase(), label };
  }).sort((a, b) => a.label.localeCompare(b.label));
}

export function summarizeByDate(records) {
  return groupRecords(records, (record) => ({ id: record.date, label: record.date })).sort(
    (a, b) => (a.label < b.label ? 1 : -1),
  );
}
