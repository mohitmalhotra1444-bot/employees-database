import { useMemo } from 'react';
import Productivity from '../components/Productivity';
import EmptyState from '../components/EmptyState';
import { percentage, summarizeByDate, summarizeByEmployee, summarizeRecords } from '../utils/calculations';
import { formatDate, formatNumber, formatPercent } from '../utils/format';

export default function ReportsPage({ records }) {
  const summary = useMemo(() => summarizeRecords(records), [records]);
  const byEmployee = useMemo(() => summarizeByEmployee(records), [records]);
  const byDate = useMemo(() => summarizeByDate(records), [records]);

  if (records.length === 0) {
    return (
      <section className="card">
        <EmptyState
          icon="reports"
          title="No report data yet"
          text="Reports are generated from saved employee records. Add a record to see attendance and productivity summaries."
          action={{ href: '#/add', label: 'Add Record' }}
        />
      </section>
    );
  }

  const onTime = summary.totalRecords - summary.totalLate;
  const onTimePct = percentage(onTime, summary.totalRecords);
  const latePct = percentage(summary.totalLate, summary.totalRecords);

  return (
    <div className="report-page">
      <section className="report-grid" aria-label="Report overview">
        <article className="card report-card">
          <h3>Attendance Overview</h3>
          <div className="split-bar" role="img" aria-label={`${onTimePct}% on time, ${latePct}% late`}>
            <span className="split-bar__ontime" style={{ width: `${onTimePct}%` }} />
            <span className="split-bar__late" style={{ width: `${latePct}%` }} />
          </div>
          <div className="legend">
            <span>
              <i className="swatch swatch-green" /> On time: <strong>{formatNumber(onTime)}</strong> ({formatPercent(onTimePct)})
            </span>
            <span>
              <i className="swatch swatch-red" /> Late: <strong>{formatNumber(summary.totalLate)}</strong> ({formatPercent(latePct)})
            </span>
          </div>
        </article>

        <article className="card report-card">
          <h3>Case Completion</h3>
          <p className="big"><Productivity value={summary.overallProductivity} /></p>
          <div className="progress progress-lg" aria-hidden="true">
            <span style={{ width: `${Math.min(100, summary.overallProductivity ?? 0)}%` }} />
          </div>
          <dl className="mini-stats">
            <div>
              <dt>Allocated</dt>
              <dd>{formatNumber(summary.totalAllocated)}</dd>
            </div>
            <div>
              <dt>Completed</dt>
              <dd>{formatNumber(summary.totalCompleted)}</dd>
            </div>
            <div>
              <dt>Pending</dt>
              <dd>{formatNumber(summary.totalPending)}</dd>
            </div>
          </dl>
        </article>

        <article className="card report-card">
          <h3>Coverage</h3>
          <p className="big">{formatNumber(byEmployee.length)}</p>
          <p className="muted">Distinct employees tracked</p>
          <dl className="mini-stats mini-stats--two">
            <div>
              <dt>Records</dt>
              <dd>{formatNumber(summary.totalRecords)}</dd>
            </div>
            <div>
              <dt>Days recorded</dt>
              <dd>{formatNumber(byDate.length)}</dd>
            </div>
          </dl>
        </article>
      </section>

      <section className="card">
        <div className="card__header">
          <div>
            <h2>Employee Performance Summary</h2>
            <p>Totals across all records for each employee, sorted by name</p>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Employee Name</th>
                <th scope="col" className="num">Records</th>
                <th scope="col" className="num">Allocated</th>
                <th scope="col" className="num">Completed</th>
                <th scope="col" className="num">Pending</th>
                <th scope="col" className="num">Late Arrivals</th>
                <th scope="col">Productivity</th>
              </tr>
            </thead>
            <tbody>
              {byEmployee.map((row) => (
                <tr key={row.id}>
                  <td className="name-cell" data-label="Employee Name">{row.label}</td>
                  <td className="num" data-label="Records">{formatNumber(row.records)}</td>
                  <td className="num" data-label="Allocated">{formatNumber(row.allocated)}</td>
                  <td className="num" data-label="Completed">{formatNumber(row.completed)}</td>
                  <td className="num" data-label="Pending">{formatNumber(row.pending)}</td>
                  <td className="num" data-label="Late Arrivals">{formatNumber(row.late)}</td>
                  <td data-label="Productivity">
                    <Productivity value={row.productivity} bar />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <div className="card__header">
          <div>
            <h2>Daily Summary</h2>
            <p>Totals for each date with records, most recent first</p>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col" className="num">Records</th>
                <th scope="col" className="num">Allocated</th>
                <th scope="col" className="num">Completed</th>
                <th scope="col" className="num">Pending</th>
                <th scope="col" className="num">Late Arrivals</th>
                <th scope="col">Productivity</th>
              </tr>
            </thead>
            <tbody>
              {byDate.map((row) => (
                <tr key={row.id}>
                  <td className="name-cell" data-label="Date">{formatDate(row.label)}</td>
                  <td className="num" data-label="Records">{formatNumber(row.records)}</td>
                  <td className="num" data-label="Allocated">{formatNumber(row.allocated)}</td>
                  <td className="num" data-label="Completed">{formatNumber(row.completed)}</td>
                  <td className="num" data-label="Pending">{formatNumber(row.pending)}</td>
                  <td className="num" data-label="Late Arrivals">{formatNumber(row.late)}</td>
                  <td data-label="Productivity">
                    <Productivity value={row.productivity} bar />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
