import AttendanceBadge from './AttendanceBadge';
import Productivity from './Productivity';
import EmptyState from './EmptyState';
import { enrichRecord } from '../utils/calculations';
import { formatDate, formatTime } from '../utils/format';

// Shared table for employee records. Receives raw records and derives the
// pending, productivity and attendance values on render.
export default function RecordsTable({
  records,
  onDeleteRecord,
  emptyTitle = 'No records found',
  emptyText = '',
  emptyAction = null,
}) {
  if (records.length === 0) {
    return (
      <EmptyState icon="inbox" title={emptyTitle} text={emptyText} action={emptyAction} />
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table records-table">
        <thead>
          <tr>
            <th scope="col">Employee Name</th>
            <th scope="col">Date</th>
            <th scope="col">Arrival Time</th>
            <th scope="col" className="num">Allocated</th>
            <th scope="col" className="num">Completed</th>
            <th scope="col" className="num">Pending</th>
            <th scope="col">Productivity</th>
            <th scope="col">Attendance</th>
            {onDeleteRecord && <th scope="col">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {records.map((raw) => {
            const record = enrichRecord(raw);
            return (
              <tr key={record.id}>
                <td className="name-cell" data-label="Employee Name">
                  {record.employeeName}
                </td>
                <td data-label="Date">{formatDate(record.date)}</td>
                <td data-label="Arrival Time">{formatTime(record.arrivalTime)}</td>
                <td className="num" data-label="Allocated">{record.allocatedCases}</td>
                <td className="num" data-label="Completed">{record.completedCases}</td>
                <td className="num" data-label="Pending">{record.pendingCases}</td>
                <td data-label="Productivity">
                  <Productivity value={record.productivity} bar />
                </td>
                <td data-label="Attendance">
                  <AttendanceBadge status={record.attendanceStatus} />
                </td>
                {onDeleteRecord && (
                  <td data-label="Actions">
                    <button
                      type="button"
                      className="record-delete"
                      aria-label={`Delete record for ${record.employeeName} on ${formatDate(record.date)}`}
                      onClick={() => {
                        if (window.confirm(`Delete the record for ${record.employeeName} on ${formatDate(record.date)}? This cannot be undone.`)) {
                          onDeleteRecord(record.id);
                        }
                      }}
                    >
                      Delete
                    </button>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
