import Icon from './Icon.jsx';

export default function AlertBanner({
  tone = 'warning',
  title,
  message,
  action,
  icon = 'alerts',
}) {
  return (
    <div className={`w2f-banner w2f-banner--${tone}`} role="alert">
      <Icon name={icon} size={20} className="w2f-banner__icon" />
      <div className="w2f-banner__body">
        {title && <p className="w2f-banner__title">{title}</p>}
        {message && <p className="w2f-banner__message">{message}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
