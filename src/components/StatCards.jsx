import Icon from './Icon';
import { isLowProductivity } from '../utils/calculations';
import { formatNumber, formatPercent } from '../utils/format';

export default function StatCards({ summary }) {
  const cards = [
    {
      key: 'records',
      label: 'Total Employee Records',
      value: formatNumber(summary.totalRecords),
      icon: 'users',
      tone: 'navy',
    },
    {
      key: 'allocated',
      label: 'Total Allocated Cases',
      value: formatNumber(summary.totalAllocated),
      icon: 'folder',
      tone: 'navy',
    },
    {
      key: 'completed',
      label: 'Total Completed Cases',
      value: formatNumber(summary.totalCompleted),
      icon: 'checkSquare',
      tone: 'green',
    },
    {
      key: 'pending',
      label: 'Total Pending Cases',
      value: formatNumber(summary.totalPending),
      icon: 'hourglass',
      tone: 'amber',
    },
    {
      key: 'late',
      label: 'Total Late Arrivals',
      value: formatNumber(summary.totalLate),
      icon: 'alert',
      tone: 'red',
    },
    {
      key: 'productivity',
      label: 'Overall Productivity',
      value: formatPercent(summary.overallProductivity),
      icon: 'trend',
      tone: isLowProductivity(summary.overallProductivity) ? 'red' : 'navy',
      low: isLowProductivity(summary.overallProductivity),
    },
  ];

  return (
    <section className="stat-grid" aria-label="Key statistics">
      {cards.map((card) => (
        <article key={card.key} className={`stat-card tone-${card.tone}`}>
          <div className="stat-card__icon">
            <Icon name={card.icon} size={22} />
          </div>
          <div className="stat-card__body">
            <p className="stat-card__label">{card.label}</p>
            <p className={`stat-card__value${card.low ? ' productivity-low' : ''}`}>{card.value}</p>
          </div>
        </article>
      ))}
    </section>
  );
}
