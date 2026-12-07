import { isLowProductivity } from '../utils/calculations';
import { formatPercent } from '../utils/format';

// All productivity displays use the unrounded value for the warning threshold.
export default function Productivity({ value, bar = false }) {
  const low = isLowProductivity(value);
  return (
    <span className={`prod-cell${low ? ' prod-cell--low' : ''}`}>
      {bar && value !== null && (
        <span className="progress" aria-hidden="true">
          <span style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
        </span>
      )}
      <strong>{formatPercent(value)}{low && <span className="sr-only"> (below 70% productivity)</span>}</strong>
    </span>
  );
}
