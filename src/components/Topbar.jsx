import Icon from './Icon';

export default function Topbar({ title, subtitle, dateLabel, onMenuClick, showAddButton }) {
  return (
    <header className="topbar">
      <button
        type="button"
        className="icon-btn menu-btn"
        onClick={onMenuClick}
        aria-label="Open navigation menu"
      >
        <Icon name="menu" />
      </button>

      <div className="topbar__titles">
        <h1>{title}</h1>
        <p className="topbar__subtitle">{subtitle}</p>
      </div>

      <span className="topbar__date">{dateLabel}</span>

      {showAddButton && (
        <a href="#/add" className="btn btn-primary btn-lg add-record-btn">
          <Icon name="plus" size={18} />
          <span>Add Record</span>
        </a>
      )}
    </header>
  );
}
