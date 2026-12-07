import { ATTENDANCE_STATUS } from '../utils/calculations';

export default function AttendanceBadge({ status }) {
  const isLate = status === ATTENDANCE_STATUS.LATE;
  return (
    <span className={`badge ${isLate ? 'badge-late' : 'badge-ontime'}`}>
      {status}
    </span>
  );
}
