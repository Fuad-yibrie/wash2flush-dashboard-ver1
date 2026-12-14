import Icon from '../components/common/Icon.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import StatusIndicator from '../components/common/StatusIndicator.jsx';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: 'dashboard' },
  { id: 'sources', label: 'Sources', shortLabel: 'Sources', icon: 'sources' },
  { id: 'operation', label: 'System Operation', shortLabel: 'Operate', icon: 'operation' },
  { id: 'alerts', label: 'Alerts & Safety', shortLabel: 'Alerts', icon: 'alerts' },
  { id: 'maintenance', label: 'Maintenance', shortLabel: 'Info', icon: 'maintenance' },
];

export default function MainLayout({
  activePage,
  onNavigate,
  isConnected = false,
  isSimulation = false,
  activeAlertCount = 0,
  globalBanners = null,
  simulationPanel = null,
  children,
}) {
  const connectionTone = isConnected ? 'ok' : 'fault';
  const connectionLabel = isConnected ? 'ESP32 Connected' : 'ESP32 Offline';

  return (
    <div className="w2f-shell">
      {/* Desktop Sidebar */}
      <aside className="w2f-sidebar" aria-label="Primary Navigation">
        <div className="w2f-sidebar__brand">
          <Icon name="sources" size={22} />
          <span>Wash2Flush</span>
        </div>

        <nav className="w2f-sidebar__nav">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`w2f-sidebar__btn ${isActive ? 'w2f-sidebar__btn--active' : ''}`}
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon name={item.icon} size={18} />
                <span>{item.label}</span>
                {item.id === 'alerts' && activeAlertCount > 0 && (
                  <span className="w2f-alert-badge-count">{activeAlertCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="w2f-sidebar__footer">
          <StatusIndicator tone={connectionTone} label={connectionLabel} />
          {isSimulation && <StatusBadge tone="sim">SIMULATION DATA</StatusBadge>}
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="w2f-topbar">
        <div className="w2f-topbar__brand">
          <Icon name="sources" size={20} />
          <span>Wash2Flush</span>
        </div>
        <div className="w2f-topbar__status">
          {isSimulation && <StatusBadge tone="sim">SIMULATION</StatusBadge>}
          <StatusBadge tone={connectionTone}>
            {isConnected ? 'Online' : 'Offline'}
          </StatusBadge>
        </div>
      </header>

      {/* Main Content */}
      <main className="w2f-main">
        {globalBanners}
        {children}
        {simulationPanel}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="w2f-bottom-nav" aria-label="Mobile Navigation">
        {NAV_ITEMS.map((item) => {
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`w2f-bottom-nav__btn ${isActive ? 'w2f-bottom-nav__btn--active' : ''}`}
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon name={item.icon} size={18} />
              <span className="w2f-bottom-nav__label">
                {item.shortLabel}
                {item.id === 'alerts' && activeAlertCount > 0 ? ` (${activeAlertCount})` : ''}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
