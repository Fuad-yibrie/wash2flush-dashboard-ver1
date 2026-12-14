import PageHeader from '../components/common/PageHeader.jsx';
import AlertBanner from '../components/common/AlertBanner.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import AlertCard from '../components/alerts/AlertCard.jsx';

export default function AlertsSafety({ alerts, isSimulation }) {
  const activeAlerts = alerts.filter((a) => a.active);
  const clearedAlerts = alerts.filter((a) => !a.active);

  return (
    <div>
      <PageHeader
        title="Alerts & Safety"
        subtitle="Active faults, warnings, and independent hardware safety rules"
        actions={isSimulation ? <StatusBadge tone="sim">SIMULATION DATA</StatusBadge> : null}
      />

      <AlertBanner
        tone="warning"
        icon="shield"
        title="Physical Emergency Stop Works Independently"
        message="The physical emergency stop button cuts power/stops operation directly in hardware and works independently of this website, Wi-Fi, or browser state. Always use the physical emergency stop in an urgent situation."
      />

      <div className="w2f-stack">
        <h2 style={{ fontSize: '17px', margin: '8px 0 0' }}>
          Active Alerts ({activeAlerts.length})
        </h2>
        {activeAlerts.length === 0 ? (
          <p className="w2f-note" style={{ margin: 0 }}>
            No active alerts.
          </p>
        ) : (
          activeAlerts.map((alert) => <AlertCard key={alert.id} alert={alert} />)
        )}

        {clearedAlerts.length > 0 && (
          <>
            <h2 style={{ fontSize: '17px', margin: '12px 0 0' }}>
              Recently Cleared ({clearedAlerts.length})
            </h2>
            {clearedAlerts.map((alert) => (
              <AlertCard key={alert.id} alert={alert} />
            ))}
          </>
        )}
      </div>
    </div>
  );
}
