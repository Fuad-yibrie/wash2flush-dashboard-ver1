import PageHeader from '../components/common/PageHeader.jsx';
import Card from '../components/common/Card.jsx';
import Button from '../components/common/Button.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import InspectionChecklist from '../components/operation/InspectionChecklist.jsx';
import OperationControls from '../components/operation/OperationControls.jsx';
import {
  CHECKLIST_ITEMS,
  DESTINATIONS,
  OPERATION_STATES,
  SOURCES,
} from '../utils/constants.js';
import { computeLevelState, getLevelStateMeta } from '../utils/levelState.js';

export default function SystemOperation({
  isConnected,
  operationState,
  sensors,
  selectedSource,
  selectedDestination,
  checklist,
  masterValveCommand,
  operationMessage,
  onSelectSource,
  onSelectDestination,
  onToggleChecklist,
  onRequestStart,
  onRequestStop,
  onResetOperation,
  isSimulation,
}) {
  const isActiveRun = [
    OPERATION_STATES.START_REQUESTED,
    OPERATION_STATES.STARTING,
    OPERATION_STATES.RUNNING,
    OPERATION_STATES.STOP_REQUESTED,
  ].includes(operationState);

  const confirmedCount = CHECKLIST_ITEMS.filter((i) => Boolean(checklist[i.id])).length;
  const allConfirmed = confirmedCount === CHECKLIST_ITEMS.length;

  const selectedReading = selectedSource ? sensors[selectedSource] : null;
  const sensorInstalled = selectedReading?.sensorInstalled !== false;
  const selectedLevelState =
    isConnected && selectedSource && sensorInstalled
      ? computeLevelState(selectedReading?.high, selectedReading?.low)
      : null;
  const selectedLevelMeta = selectedLevelState
    ? getLevelStateMeta(selectedLevelState)
    : null;

  let startBlockReason = null;
  if (!isConnected) {
    startBlockReason = 'ESP32 is offline. Starting is disabled.';
  } else if (operationState === OPERATION_STATES.EMERGENCY_STOP) {
    startBlockReason = 'Emergency stop is active on the controller.';
  } else if (operationState === OPERATION_STATES.FAULT) {
    startBlockReason = 'Controller is in FAULT state. Clear fault before starting.';
  } else if (!selectedSource) {
    startBlockReason = 'Select a greywater source.';
  } else if (selectedLevelMeta && !selectedLevelMeta.selectable) {
    startBlockReason = selectedLevelMeta.blockReason;
  } else if (!selectedDestination) {
    startBlockReason = 'Select a destination.';
  } else if (!allConfirmed) {
    startBlockReason = `Complete all ${CHECKLIST_ITEMS.length} owner confirmations (${confirmedCount} of ${CHECKLIST_ITEMS.length} confirmed).`;
  }

  const canRequestStart = !startBlockReason && !isActiveRun;
  const canRequestStop =
    isConnected &&
    [
      OPERATION_STATES.START_REQUESTED,
      OPERATION_STATES.STARTING,
      OPERATION_STATES.RUNNING,
    ].includes(operationState);

  return (
    <div>
      <PageHeader
        title="System Operation"
        subtitle="Step-by-step pre-operation checks, route selection, and controller commands"
      />

      <div className="w2f-stack">
        {/* Step 1: Source */}
        <Card
          title="Step 1: Choose Greywater Source"
          subtitle="Changing source resets owner confirmations"
          headerRight={isSimulation ? <StatusBadge tone="sim">SIMULATION DATA</StatusBadge> : null}
        >
          <div className="w2f-grid w2f-grid--3">
            {SOURCES.map((src) => {
              const r = sensors[src.id];
              const installed = r?.sensorInstalled !== false;
              const level =
                isConnected && installed ? computeLevelState(r?.high, r?.low) : null;
              const meta = level ? getLevelStateMeta(level) : null;
              const blocked = !isConnected || (meta && !meta.selectable) || isActiveRun;
              const active = selectedSource === src.id;

              return (
                <div key={src.id} className="w2f-stack">
                  <Button
                    variant={active ? 'primary' : 'secondary'}
                    fullWidth
                    disabled={blocked}
                    onClick={() => onSelectSource(src.id)}
                  >
                    {src.label}
                  </Button>
                  <div style={{ fontSize: '12px', color: 'var(--color-muted)' }}>
                    {!isConnected
                      ? 'Offline'
                      : !installed
                      ? 'No electronic monitoring'
                      : `Level: ${level}`}
                    {meta && !meta.selectable && ` — ${meta.blockReason}`}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Step 3: Destination */}
        <Card
          title="Step 3: Choose Destination"
          subtitle="Changing destination resets owner confirmations. Confirm manual destination valve in the checklist."
        >
          <div className="w2f-grid w2f-grid--2">
            {DESTINATIONS.map((dest) => {
              const active = selectedDestination === dest.id;
              return (
                <Button
                  key={dest.id}
                  variant={active ? 'primary' : 'secondary'}
                  fullWidth
                  disabled={isActiveRun}
                  onClick={() => onSelectDestination(dest.id)}
                >
                  {dest.label}
                </Button>
              );
            })}
          </div>
        </Card>

        {/* Step 2 & 4: Checklist */}
        <InspectionChecklist
          checklist={checklist}
          onToggleItem={onToggleChecklist}
          disabled={isActiveRun}
        />

        {/* Step 5 & 6: Review & Start/Stop */}
        <OperationControls
          isConnected={isConnected}
          operationState={operationState}
          selectedSource={selectedSource}
          selectedDestination={selectedDestination}
          confirmedCount={confirmedCount}
          totalChecklist={CHECKLIST_ITEMS.length}
          canRequestStart={canRequestStart}
          canRequestStop={canRequestStop}
          startBlockReason={startBlockReason}
          operationMessage={operationMessage}
          masterValveCommand={masterValveCommand}
          onRequestStart={onRequestStart}
          onRequestStop={onRequestStop}
          onResetOperation={onResetOperation}
          isSimulation={isSimulation}
        />
      </div>
    </div>
  );
}
