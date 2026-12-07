// Persistence layer for employee records (browser Local Storage).
import { STORAGE_KEY } from '../constants.js';
import { validateRecordForm } from '../utils/validation.js';

function createId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function isStoredRecord(item) {
  return (
    item !== null &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    typeof item.employeeName === 'string' &&
    typeof item.date === 'string' &&
    typeof item.arrivalTime === 'string' &&
    Number.isFinite(item.allocatedCases) &&
    Number.isFinite(item.completedCases)
  );
}

export function loadRecords() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isStoredRecord) : [];
  } catch (error) {
    console.error('Could not read employee records from Local Storage.', error);
    return [];
  }
}

// Returns true when the write succeeded.
export function saveRecords(records) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    return true;
  } catch (error) {
    console.error('Could not save employee records to Local Storage.', error);
    return false;
  }
}

// Builds a stored record from validated form values.
export function createRecord(values) {
  const errors = validateRecordForm(values);
  if (Object.keys(errors).length) throw new Error(`Invalid record: ${Object.values(errors).join(' ')}`);
  return {
    id: createId(),
    employeeName: values.employeeName.trim(),
    date: values.date,
    arrivalTime: values.arrivalTime,
    allocatedCases: Number(values.allocatedCases),
    completedCases: Number(values.completedCases),
    createdAt: new Date().toISOString(),
  };
}
