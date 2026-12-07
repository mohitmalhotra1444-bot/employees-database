import { useMemo, useRef, useState } from 'react';
import Icon from '../components/Icon';
import AttendanceBadge from '../components/AttendanceBadge';
import Productivity from '../components/Productivity';
import { OFFICE_START_TIME } from '../constants';
import {
  ATTENDANCE_STATUS,
  getAttendanceStatus,
  getPendingCases,
  getProductivity,
} from '../utils/calculations';
import { formatDate, formatTime, isValidTime, todayISO } from '../utils/format';
import { NAME_MAX_LENGTH, isWholeNumber, validateRecordForm } from '../utils/validation';

function getEmptyForm() {
  return {
    employeeName: '',
    date: todayISO(),
    arrivalTime: '',
    allocatedCases: '',
    completedCases: '',
  };
}

// Live preview of the automatic calculations, based on what has been typed so far.
function buildPreview(form) {
  const allocated = isWholeNumber(form.allocatedCases) ? Number(form.allocatedCases) : null;
  const completed = isWholeNumber(form.completedCases) ? Number(form.completedCases) : null;
  const casesValid = allocated !== null && completed !== null && completed <= allocated;

  return {
    pending: casesValid ? getPendingCases(allocated, completed) : null,
    productivity: casesValid ? getProductivity(allocated, completed) : null,
    casesValid,
    attendance: isValidTime(form.arrivalTime) ? getAttendanceStatus(form.arrivalTime) : null,
  };
}

function FormField({ id, label, error, hint, full = false, children }) {
  return (
    <div className={`field ${full ? 'field--full' : ''}`}>
      <label htmlFor={id}>
        {label} <span className="required" aria-hidden="true">*</span>
      </label>
      {children}
      {error ? (
        <span id={`${id}-error`} className="field-error">
          {error}
        </span>
      ) : (
        hint && <span className="field-hint">{hint}</span>
      )}
    </div>
  );
}

function fieldA11y(id, errors) {
  const hasError = Boolean(errors[id]);
  return {
    'aria-invalid': hasError,
    'aria-describedby': hasError ? `${id}-error` : undefined,
    className: hasError ? 'is-invalid' : undefined,
  };
}

export default function AddRecordPage({ onAddRecord }) {
  const [form, setForm] = useState(getEmptyForm);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const formRef = useRef(null);

  const preview = useMemo(() => buildPreview(form), [form]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
    setSuccessMessage('');
  }

  function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateRecordForm(form);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setSuccessMessage('');
      formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    const saved = onAddRecord(form);
    setSuccessMessage(`Record saved for ${saved.employeeName} on ${formatDate(saved.date)}.`);
    // Keep the date so several entries for the same day can be added quickly.
    setForm({ ...getEmptyForm(), date: form.date });
    setErrors({});
  }

  function handleClear() {
    setForm(getEmptyForm());
    setErrors({});
    setSuccessMessage('');
  }

  return (
    <div className="add-layout">
      <section className="card">
        <div className="card__header">
          <div>
            <h2>Employee Attendance &amp; Case Details</h2>
            <p>Fill in every field, then add the record to save it on this device.</p>
          </div>
        </div>

        <form ref={formRef} className="card__body" onSubmit={handleSubmit} noValidate>
          {successMessage && (
            <div className="alert alert-success" role="status">
              <Icon name="checkCircle" size={20} />
              <span>{successMessage}</span>
            </div>
          )}

          <div className="form-grid">
            <FormField id="employeeName" label="Employee Name" error={errors.employeeName} full>
              <input
                id="employeeName"
                name="employeeName"
                type="text"
                placeholder="Enter full name"
                autoComplete="off"
                maxLength={NAME_MAX_LENGTH}
                value={form.employeeName}
                onChange={handleChange}
                {...fieldA11y('employeeName', errors)}
              />
            </FormField>

            <FormField id="date" label="Date" error={errors.date}>
              <input
                id="date"
                name="date"
                type="date"
                max={todayISO()}
                value={form.date}
                onChange={handleChange}
                {...fieldA11y('date', errors)}
              />
            </FormField>

            <FormField
              id="arrivalTime"
              label="Office Arrival Time"
              error={errors.arrivalTime}
              hint={`Office start ${formatTime(OFFICE_START_TIME)}. Later arrivals are marked Late.`}
            >
              <input
                id="arrivalTime"
                name="arrivalTime"
                type="time"
                value={form.arrivalTime}
                onChange={handleChange}
                {...fieldA11y('arrivalTime', errors)}
              />
            </FormField>

            <FormField id="allocatedCases" label="Total Allocated Cases" error={errors.allocatedCases}>
              <input
                id="allocatedCases"
                name="allocatedCases"
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                placeholder="0"
                value={form.allocatedCases}
                onChange={handleChange}
                {...fieldA11y('allocatedCases', errors)}
              />
            </FormField>

            <FormField id="completedCases" label="Total Completed Cases" error={errors.completedCases}>
              <input
                id="completedCases"
                name="completedCases"
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                placeholder="0"
                value={form.completedCases}
                onChange={handleChange}
                {...fieldA11y('completedCases', errors)}
              />
            </FormField>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={handleClear}>
              Clear Form
            </button>
            <button type="submit" className="btn btn-primary btn-lg">
              <Icon name="plus" size={18} />
              <span>Add Record</span>
            </button>
          </div>
        </form>
      </section>

      <aside className="card preview-card" aria-label="Automatic calculations preview">
        <div className="card__header">
          <div>
            <h2>Automatic Calculations</h2>
            <p>Updates as you type</p>
          </div>
        </div>
        <div className="card__body preview-list">
          <div className="preview-item">
            <span>Pending Cases</span>
            <strong>{preview.pending ?? '—'}</strong>
          </div>
          <div className="preview-item">
            <span>Productivity</span>
            {preview.casesValid ? <Productivity value={preview.productivity} /> : <strong>—</strong>}
          </div>
          <div className="preview-item">
            <span>Attendance Status</span>
            {preview.attendance ? (
              <AttendanceBadge status={preview.attendance} />
            ) : (
              <strong>—</strong>
            )}
          </div>

          <ul className="preview-notes">
            <li>Pending = allocated − completed</li>
            <li>Productivity = completed ÷ allocated × 100</li>
            <li>
              Attendance is <strong>{ATTENDANCE_STATUS.LATE}</strong> when arrival is after{' '}
              {formatTime(OFFICE_START_TIME)}
            </li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
