import Card from '../common/Card.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import StatusIndicator from '../common/StatusIndicator.jsx';
import { formatTimestamp, getOperationTone } from '../../utils/formatters.js';

export default function SystemSummaryCard({
  isConnected,
  lastUpdated,
  operationState,
  overallStatus,
  isSimulation,
}) {
  const opTone = isConnected ? getOperationTone(operationState) : 'fault';
  const displayOp = isConnected ? operationState : 'OFFLINE';

  return (
    <Card
      title="System Overview"
      subtitle="Controller and connection status"
      headerRight={isSimulation ? <StatusBadge tone="sim">SIMULATION DATA</StatusBadge> : null}
    >
      <div className="w2f-kv-list">
        <div className="w2f-kv-row">
          <span className="w2f-kv-row__label">Overall Status</span>
          <StatusBadge tone={isConnected ? overallStatus.tone : 'fault'}>
            {isConnected ? overallStatus.label : 'OFFLINE'}
          </StatusBadge>
        </div>
        <div className="w2f-kv-row">
          <span className="w2f-kv-row__label">ESP32 Connection</span>
          <StatusIndicator
            tone={isConnected ? 'ok' : 'fault'}
            label={isConnected ? 'Connected' : 'Unreachable'}
          />
        </div>
        <div className="w2f-kv-row">
          <span className="w2f-kv-row__label">Last Successful Update</span>
          <span className="w2f-kv-row__value">{formatTimestamp(lastUpdated)}</span>
        </div>
        <div className="w2f-kv-row">
          <span className="w2f-kv-row__label">Operation State</span>
          <StatusBadge tone={opTone}>{displayOp}</StatusBadge>
        </div>
      </div>
    </Card>
  );
}
