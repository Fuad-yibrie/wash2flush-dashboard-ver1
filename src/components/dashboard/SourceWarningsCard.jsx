import Card from '../common/Card.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import Button from '../common/Button.jsx';
import Icon from '../common/Icon.jsx';
import { SOURCES } from '../../utils/constants.js';
import { computeLevelState, getLevelStateMeta } from '../../utils/levelState.js';

export default function SourceWarningsCard({
  isConnected,
  sensors,
  alerts,
  onNavigate,
  isSimulation,
}) {
  const activeAlerts = alerts.filter((a) => a.active);
  const sourceWarnings = isConnected
    ? SOURCES.map((src) => {
        const reading = sensors[src.id];
        if (!reading || reading.sensorInstalled === false) return null;
        const levelState = computeLevelState(reading.high, reading.low);
        const meta = getLevelStateMeta(levelState);
        if (meta.tone === 'ok') return null;
        return {
          id: src.id,
          label: src.label,
          levelState,
          tone: meta.tone,
          message: meta.blockReason || meta.warning,
        };
      }).filter(Boolean)
    : [];

  return (
    <Card
      title="Warnings & Active Alerts"
      subtitle="Source threshold warnings and controller alerts"
      headerRight={isSimulation ? <StatusBadge tone="sim">SIMULATION DATA</StatusBadge> : null}
    >
      <div className="w2f-stack">
        {!isConnected ? (
          <p className="w2f-note" style={{ margin: 0 }}>
            Live source warnings are unavailable while ESP32 is offline. Last readings are
            not shown as current.
          </p>
        ) : sourceWarnings.length === 0 ? (
          <p className="w2f-note" style={{ margin: 0 }}>
            No source level warnings. All monitored sources are between thresholds.
          </p>
        ) : (
          sourceWarnings.map((w) => (
            <div key={w.id} className="w2f-kv-row">
              <div>
                <strong>{w.label}: </strong>
                <span>{w.message}</span>
              </div>
              <StatusBadge tone={w.tone}>{w.levelState}</StatusBadge>
            </div>
          ))
        )}

        <div className="w2f-kv-row">
          <span className="w2f-kv-row__label">Active Alerts</span>
          <StatusBadge tone={activeAlerts.length > 0 ? 'fault' : 'ok'}>
            {activeAlerts.length} Active
          </StatusBadge>
        </div>

        <div className="w2f-row-actions">
          <Button variant="primary" onClick={() => onNavigate('operation')}>
            <Icon name="operation" size={16} />
            Go to System Operation
          </Button>
          <Button variant="secondary" onClick={() => onNavigate('alerts')}>
            <Icon name="alerts" size={16} />
            View Alerts
          </Button>
        </div>
      </div>
    </Card>
  );
}
