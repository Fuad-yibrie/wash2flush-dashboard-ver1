import Card from '../common/Card.jsx';
import Button from '../common/Button.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import Icon from '../common/Icon.jsx';
import { getDestinationLabel, getSourceLabel } from '../../utils/constants.js';
import { getOperationTone } from '../../utils/formatters.js';

export default function OperationControls({
  isConnected,
  operationState,
  selectedSource,
  selectedDestination,
  confirmedCount,
  totalChecklist,
  canRequestStart,
  canRequestStop,
  startBlockReason,
  operationMessage,
  masterValveCommand,
  onRequestStart,
  onRequestStop,
  onResetOperation,
  isSimulation,
}) {
  const tone = isConnected ? getOperationTone(operationState) : 'fault';

  return (
    <Card
      title="Step 5 & 6: Review & Request Operation"
      subtitle="Review selections and send start or stop request to ESP32"
      headerRight={isSimulation ? <StatusBadge tone="sim">SIMULATION DATA</StatusBadge> : null}
    >
      <div className="w2f-stack">
        <div className="w2f-kv-list">
          <div className="w2f-kv-row">
            <span className="w2f-kv-row__label">Current State</span>
            <StatusBadge tone={tone}>
              {isConnected ? operationState : 'OFFLINE'}
            </StatusBadge>
          </div>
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
            <span className="w2f-kv-row__label">Owner Confirmations</span>
            <span className="w2f-kv-row__value">
              {confirmedCount} of {totalChecklist} confirmed
            </span>
          </div>
          <div className="w2f-kv-row">
            <span className="w2f-kv-row__label">Master Valve COMMAND</span>
            <span className="w2f-kv-row__value">
              {isConnected ? masterValveCommand || 'CLOSED' : 'UNAVAILABLE'}
            </span>
          </div>
        </div>

        {operationMessage && (
          <div
            className={`w2f-banner w2f-banner--${
              operationMessage.tone || 'neutral'
            }`}
            style={{ marginBottom: 0 }}
            role="status"
          >
            <Icon name="alerts" size={18} className="w2f-banner__icon" />
            <div className="w2f-banner__body">
              <p className="w2f-banner__title">{operationMessage.title}</p>
              <p className="w2f-banner__message">{operationMessage.text}</p>
            </div>
          </div>
        )}

        {startBlockReason && !canRequestStop && (
          <p className="w2f-note" style={{ margin: 0 }}>
            <strong>Cannot start yet:</strong> {startBlockReason}
          </p>
        )}

        <div className="w2f-row-actions">
          <Button
            variant="primary"
            disabled={!canRequestStart}
            onClick={onRequestStart}
          >
            <Icon name="operation" size={16} />
            Request Start
          </Button>

          <Button
            variant="danger"
            disabled={!canRequestStop}
            onClick={onRequestStop}
          >
            <Icon name="stop" size={16} />
            Request Stop
          </Button>

          {(operationState === 'COMPLETED' || operationState === 'FAULT') && (
            <Button variant="secondary" onClick={onResetOperation}>
              Acknowledge & Reset
            </Button>
          )}
        </div>

        <p className="w2f-note" style={{ margin: 0 }}>
          Clicking <strong>Request Start</strong> sends a request to the ESP32. The
          dashboard will show <strong>RUNNING</strong> only after the ESP32 confirms it.
        </p>
      </div>
    </Card>
  );
}
