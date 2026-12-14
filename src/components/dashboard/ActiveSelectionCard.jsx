import Card from '../common/Card.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import { getDestinationLabel, getSourceLabel } from '../../utils/constants.js';

export default function ActiveSelectionCard({
  isConnected,
  selectedSource,
  selectedDestination,
  masterValveCommand,
  isSimulation,
}) {
  return (
    <Card
      title="Active Route & Valve Command"
      subtitle="Selected source, destination, and controller command"
      headerRight={isSimulation ? <StatusBadge tone="sim">SIMULATION DATA</StatusBadge> : null}
    >
      <div className="w2f-kv-list">
        <div className="w2f-kv-row">
          <span className="w2f-kv-row__label">Selected Source</span>
          <span className="w2f-kv-row__value">{getSourceLabel(selectedSource)}</span>
        </div>
        <div className="w2f-kv-row">
          <span className="w2f-kv-row__label">Selected Destination</span>
          <span className="w2f-kv-row__value">
            {getDestinationLabel(selectedDestination)}
          </span>
        </div>
        <div className="w2f-kv-row">
          <span className="w2f-kv-row__label">Master Valve COMMAND</span>
          <StatusBadge tone={isConnected ? 'neutral' : 'fault'}>
            {isConnected ? masterValveCommand || 'CLOSED' : 'UNAVAILABLE (OFFLINE)'}
          </StatusBadge>
        </div>
      </div>
      <p className="w2f-note" style={{ marginTop: '12px', marginBottom: 0 }}>
        Master valve shows the <strong>controller command status</strong>, not a confirmed
        physical valve position. Manual source and destination valves are owner-confirmed.
      </p>
    </Card>
  );
}
