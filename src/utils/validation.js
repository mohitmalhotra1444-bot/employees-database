import { MAX_CASES } from '../constants.js';
import { isValidISODate, isValidTime, todayISO } from './format.js';

export const NAME_MAX_LENGTH = 80;

export function isWholeNumber(value) {
  return /^\d+$/.test(String(value ?? '').trim()) && Number(value) <= MAX_CASES;
}

// Validates the Add Employee Record form. Returns an object keyed by field name;
// an empty object means the form is valid.
export function validateRecordForm(values) {
  const errors = {};

  const name = String(values.employeeName ?? '').trim();
  if (!name) {
    errors.employeeName = 'Employee name is required.';
  } else if (name.length > NAME_MAX_LENGTH) {
    errors.employeeName = `Name must be ${NAME_MAX_LENGTH} characters or fewer.`;
  }

  if (!values.date) {
    errors.date = 'Date is required.';
  } else if (!isValidISODate(values.date)) {
    errors.date = 'Enter a valid date.';
  } else if (values.date > todayISO()) {
    errors.date = 'Date cannot be in the future.';
  }

  if (!values.arrivalTime) {
    errors.arrivalTime = 'Office arrival time is required.';
  } else if (!isValidTime(values.arrivalTime)) {
    errors.arrivalTime = 'Enter a valid time (HH:MM).';
  }

  const allocated = String(values.allocatedCases ?? '').trim();
  if (allocated === '') {
    errors.allocatedCases = 'Total allocated cases is required.';
  } else if (!isWholeNumber(allocated)) {
    errors.allocatedCases = `Enter a whole number from 0 to ${MAX_CASES.toLocaleString('en-IN')}.`;
  }

  const completed = String(values.completedCases ?? '').trim();
  if (completed === '') {
    errors.completedCases = 'Total completed cases is required.';
  } else if (!isWholeNumber(completed)) {
    errors.completedCases = `Enter a whole number from 0 to ${MAX_CASES.toLocaleString('en-IN')}.`;
  } else if (!errors.allocatedCases && Number(completed) > Number(allocated)) {
    errors.completedCases = 'Completed cases cannot exceed allocated cases.';
  }

  return errors;
}
