import { useMemo, useState } from 'react';
import RecordsTable from '../components/RecordsTable';
import { searchRecords } from '../utils/searchRecords';
import { downloadCsv, downloadExcel } from '../utils/recordExport';

export default function RecordsPage({ records, onDeleteRecord }) {
  const [query, setQuery] = useState('');
  const [exportError, setExportError] = useState('');
  const [exporting, setExporting] = useState(false);
  const filtered = useMemo(() => searchRecords(records, query), [records, query]);
  const count = records.length;

  async function handleExport(type) {
    setExportError('');
    try {
      setExporting(true);
      if (type === 'csv') downloadCsv(records);
      else await downloadExcel(records);
    } catch (error) {
      console.error('Export failed:', error);
      setExportError('Could not create the download. Please try again.');
    } finally {
      setExporting(false);
    }
  }

  return (
    <section className="card">
      <div className="card__header">
        <div>
          <h2>All Employee Records</h2>
          <p>{count} {count === 1 ? 'entry' : 'entries'} saved on this device</p>
        </div>
        <div className="records-export">
          <button type="button" className="btn btn-secondary" onClick={() => handleExport('csv')} disabled={exporting}>Download CSV</button>
          <button type="button" className="btn btn-secondary" onClick={() => handleExport('excel')} disabled={exporting}>Download Excel</button>
        </div>
      </div>
      <div className="records-toolbar">
        <label htmlFor="employee-search">Search employees</label>
        <input id="employee-search" type="search" placeholder="Search by employee name" value={query} onChange={(event) => setQuery(event.target.value)} />
        {query.trim() && <span role="status">{filtered.length} {filtered.length === 1 ? 'record' : 'records'} found</span>}
        {exportError && <p className="field-error" role="alert">{exportError}</p>}
      </div>
      <RecordsTable
        records={filtered}
        onDeleteRecord={onDeleteRecord}
        emptyTitle={query.trim() ? 'No employees found' : 'No employee records yet'}
        emptyText={query.trim() ? 'Try a different name or clear your search.' : 'Records you add will appear here with their pending cases, productivity and attendance status.'}
        emptyAction={query.trim() ? null : { href: '#/add', label: 'Add Record' }}
      />
    </section>
  );
}
