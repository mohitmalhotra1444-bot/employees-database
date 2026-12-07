import { useMemo } from 'react';
import Icon from '../components/Icon';
import RecordsTable from '../components/RecordsTable';
import StatCards from '../components/StatCards';
import { summarizeRecords } from '../utils/calculations';

const RECENT_LIMIT = 5;

export default function DashboardPage({ records }) {
  const summary = useMemo(() => summarizeRecords(records), [records]);
  const recent = records.slice(0, RECENT_LIMIT);

  return (
    <>
      <StatCards summary={summary} />

      <section className="card">
        <div className="card__header">
          <div>
            <h2>Recent Records</h2>
            <p>
              {records.length > RECENT_LIMIT
                ? `Showing the latest ${RECENT_LIMIT} of ${records.length} entries`
                : 'Latest attendance and productivity entries'}
            </p>
          </div>
          <a className="link-btn" href="#/records">
            View all records
            <Icon name="arrowRight" size={16} />
          </a>
        </div>
        <RecordsTable
          records={recent}
          emptyTitle="No employee records yet"
          emptyText="Add the first employee record to start tracking attendance and productivity."
          emptyAction={{ href: '#/add', label: 'Add Record' }}
        />
      </section>
    </>
  );
}
