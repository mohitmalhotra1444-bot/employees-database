import Icon from './Icon';

export default function EmptyState({ icon = 'inbox', title, text, action = null }) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">
        <Icon name={icon} size={26} />
      </div>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action && (
        <a href={action.href} className="btn btn-primary">
          <Icon name="plus" size={18} />
          <span>{action.label}</span>
        </a>
      )}
    </div>
  );
}
