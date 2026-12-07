import { useEffect, useMemo, useState } from 'react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Icon from './components/Icon';
import DashboardPage from './pages/DashboardPage';
import RecordsPage from './pages/RecordsPage';
import AddRecordPage from './pages/AddRecordPage';
import ReportsPage from './pages/ReportsPage';
import { ROUTES } from './constants';
import { useHashRoute } from './hooks/useHashRoute';
import { useRecords } from './hooks/useRecords';
import { sortRecords } from './utils/calculations';
import { formatLongDate, todayISO } from './utils/format';

export default function App() {
  const route = useHashRoute();
  const { records, addRecord, deleteRecord, storageError } = useRecords();
  const [isNavOpen, setIsNavOpen] = useState(false);

  const currentRoute = ROUTES.find((item) => item.id === route) ?? ROUTES[0];
  const sortedRecords = useMemo(() => sortRecords(records), [records]);
  const dateLabel = formatLongDate(todayISO());

  // Close the mobile navigation and return to the top when the page changes.
  useEffect(() => {
    setIsNavOpen(false);
    window.scrollTo(0, 0);
  }, [route]);

  // Close the mobile navigation with the Escape key.
  useEffect(() => {
    if (!isNavOpen) return undefined;
    function handleKeyDown(event) {
      if (event.key === 'Escape') setIsNavOpen(false);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isNavOpen]);

  useEffect(() => {
    document.title = `${currentRoute.title} | Attendance & Productivity`;
  }, [currentRoute]);

  const pages = {
    dashboard: <DashboardPage records={sortedRecords} />,
    records: <RecordsPage records={sortedRecords} onDeleteRecord={deleteRecord} />,
    add: <AddRecordPage onAddRecord={addRecord} />,
    reports: <ReportsPage records={sortedRecords} />,
  };

  return (
    <div className={`app-shell ${isNavOpen ? 'nav-open' : ''}`}>
      <Sidebar
        activeRoute={currentRoute.id}
        isOpen={isNavOpen}
        onClose={() => setIsNavOpen(false)}
      />

      {isNavOpen && (
        <div className="nav-overlay" onClick={() => setIsNavOpen(false)} aria-hidden="true" />
      )}

      <div className="main">
        <Topbar
          title={currentRoute.title}
          subtitle={currentRoute.subtitle}
          dateLabel={dateLabel}
          onMenuClick={() => setIsNavOpen(true)}
          showAddButton={currentRoute.id !== 'add'}
        />

        <main className="content">
          {storageError && (
            <div className="alert alert-error" role="alert">
              <Icon name="alert" size={20} />
              <span>
                Browser storage is unavailable or full. New records may not be saved. Free up
                space or allow site data, then try again.
              </span>
            </div>
          )}
          {pages[currentRoute.id]}
        </main>
      </div>
    </div>
  );
}
