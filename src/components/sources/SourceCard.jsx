import Card from '../common/Card.jsx';
import Button from '../common/Button.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import StatusIndicator from '../common/StatusIndicator.jsx';
import { computeLevelState, getLevelStateMeta } from '../../utils/levelState.js';

export default function SourceCard({
  source,
  reading,
  isConnected,
  isSelected,
  inspectionConfirmed,
  onSelect,
  isSimulation,
}) {
  const sensorInstalled = reading?.sensorInstalled !== false;
  const levelState =
    isConnected && sensorInstalled
      ? computeLevelState(reading?.high, reading?.low)
      : null;
  const levelMeta = levelState ? getLevelStateMeta(levelState) : null;

  const canSelect =
    isConnected && (!sensorInstalled || (levelMeta && levelMeta.selectable));

  let blockReason = null;
  if (!isConnected) {
    blockReason = 'ESP32 is offline. Live sensor readings are unavailable.';
  } else if (sensorInstalled && levelMeta && !levelMeta.selectable) {
    blockReason = levelMeta.blockReason;
  }

  return (
    <Card
      title={source.label}
      subtitle={isSelected ? 'Currently selected source' : 'Greywater source tank'}
      highlight={isSelected}
      headerRight={isSimulation ? <StatusBadge tone="sim">SIMULATION DATA</StatusBadge> : null}
    >
      <div className="w2f-stack">
        {!isConnected ? (
          <p className="w2f-note" style={{ margin: 0 }}>
            Sensor readings unavailable while ESP32 is offline.
          </p>
        ) : !sensorInstalled ? (
          <div className="w2f-note" style={{ margin: 0 }}>
            <strong>No electronic monitoring</strong> — sensor not installed on this source.
            Rely on owner visual inspection before operating.
          </div>
        ) : (
          <div className="w2f-kv-list">
            <div className="w2f-kv-row">
              <span className="w2f-kv-row__label">High Switch</span>
              <StatusIndicator
                tone={reading.high ? 'warning' : 'neutral'}
                label={reading.high ? 'ACTIVE' : 'INACTIVE'}
              />
            </div>
            <div className="w2f-kv-row">
              <span className="w2f-kv-row__label">Low Switch</span>
              <StatusIndicator
                tone={reading.low ? 'fault' : 'neutral'}
                label={reading.low ? 'ACTIVE' : 'INACTIVE'}
              />
            </div>
            <div className="w2f-kv-row">
              <span className="w2f-kv-row__label">Level State</span>
              <StatusBadge tone={levelMeta.tone}>{levelMeta.label}</StatusBadge>
            </div>
          </div>
        )}

        <div className="w2f-kv-row">
          <span className="w2f-kv-row__label">Pretreatment Inspection</span>
          <StatusBadge tone={inspectionConfirmed ? 'ok' : 'warning'}>
            {inspectionConfirmed ? 'Owner-Confirmed' : 'Pending Owner Check'}
          </StatusBadge>
        </div>

        {levelMeta?.warning && isConnected && sensorInstalled && (
          <p className="w2f-note" style={{ margin: 0 }}>
            Warning: {levelMeta.warning}
          </p>
        )}

        {blockReason && (
          <p className="w2f-note" style={{ margin: 0 }}>
            <strong>Blocked:</strong> {blockReason}
          </p>
        )}

        <Button
          variant={isSelected ? 'secondary' : 'primary'}
          fullWidth
          disabled={!canSelect}
          onClick={() => onSelect(source.id)}
        >
          {isSelected ? 'Selected Source' : 'Select Source'}
        </Button>
      </div>
    </Card>
  );
}
