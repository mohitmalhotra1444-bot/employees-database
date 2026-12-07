import Icon from './Icon';
import { OFFICE_START_TIME, ROUTES } from '../constants';
import { formatTime } from '../utils/format';

export default function Sidebar({ activeRoute, isOpen, onClose }) {
  return (
    <aside className={`sidebar ${isOpen ? 'is-open' : ''}`} aria-label="Main navigation">
      <div className="sidebar__brand">
        <div className="brand-mark">
          <Icon name="briefcase" size={22} />
        </div>
        <div>
          <div className="brand-name">Attendance &amp; Productivity</div>
          <div className="brand-sub">Employee Management System</div>
        </div>
        <button
          type="button"
          className="icon-btn sidebar__close"
          onClick={onClose}
          aria-label="Close navigation menu"
        >
          <Icon name="close" />
        </button>
      </div>

      <nav className="sidebar__nav">
        <p className="nav-label">Main Menu</p>
        <ul className="nav-list">
          {ROUTES.map((route) => {
            const isActive = route.id === activeRoute;
            return (
              <li key={route.id}>
                <a
                  href={`#/${route.id}`}
                  className={`nav-link ${isActive ? 'is-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={onClose}
                >
                  <Icon name={route.icon} />
                  <span>{route.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="sidebar__footer">
        <span className="status-dot" aria-hidden="true" />
        <span>Late after {formatTime(OFFICE_START_TIME)}</span>
      </div>
    </aside>
  );
}
