import { ApiError, API_ERROR_TYPES } from './api.js';
import { computeLevelState } from '../utils/levelState.js';

/**
 * In-memory simulation engine.
 * Exposes the exact same API functions and return shapes as hardwareService.js.
 * Only loaded when VITE_USE_SIMULATION === 'true'.
 */

let currentScenario = 'normal';
let simState = createInitialSimState();

function makeSensor(high, low, sensorInstalled = true) {
  return {
    high,
    low,
    sensorInstalled,
    levelState: computeLevelState(high, low),
  };
}

function createInitialSimState() {
  return {
    offline: false,
    emergencyStop: false,
    operationState: 'IDLE',
    selectedSource: 'bathroom',
    selectedDestination: 'toilet_flushing',
    masterValveCommand: 'CLOSED',
    operationMessage: null,
    rejectNextStart: false,
    interruptMidRun: false,
    runTick: 0,
    sensors: {
      bathroom: makeSensor(false, false, true),
      laundry: makeSensor(false, false, true),
      vehicleWash: makeSensor(false, false, true),
    },
    alerts: [],
  };
}

function nowIso() {
  return new Date().toISOString();
}

function buildAlert(id, category, title, meaning, action, active = true) {
  return {
    id,
    category,
    title,
    meaning,
    action,
    firstSeen: nowIso(),
    active,
  };
}

export function getSimulationScenario() {
  return currentScenario;
}

export function setSimulationScenario(scenarioId) {
  currentScenario = scenarioId;
  simState = createInitialSimState();

  switch (scenarioId) {
    case 'source_full':
      simState.sensors.bathroom = makeSensor(true, false, true);
      simState.alerts.push(
        buildAlert(
          'src-full-bathroom',
          'WARNING',
          'Source FULL: Bathroom',
          'Bathroom high-level float switch is active.',
          'Consider running treatment or checking overflow path before adding more greywater.'
        )
      );
      break;

    case 'source_low':
      simState.sensors.laundry = makeSensor(false, true, true);
      simState.selectedSource = null;
      simState.alerts.push(
        buildAlert(
          'src-low-laundry',
          'WARNING',
          'Source LOW: Laundry',
          'Laundry low-level float switch is active. Source cannot be started.',
          'Wait for sufficient greywater volume or choose another source.'
        )
      );
      break;

    case 'emergency_stop':
      simState.emergencyStop = true;
      simState.operationState = 'EMERGENCY_STOP';
      simState.masterValveCommand = 'CLOSED';
      simState.alerts.push(
        buildAlert(
          'estop-active',
          'FAULT',
          'Emergency Stop Active',
          'The physical emergency stop circuit is engaged on the controller.',
          'Resolve the hazard, then release the physical emergency stop button on the hardware.'
        )
      );
      break;

    case 'offline':
      simState.offline = true;
      break;

    case 'rejected_start':
      simState.rejectNextStart = true;
      break;

    case 'successful_completion':
      // Normal sensors; clicking Request Start will step STARTING -> RUNNING -> COMPLETED
      break;

    case 'invalid_sensor':
      simState.sensors.vehicleWash = makeSensor(true, true, true);
      simState.alerts.push(
        buildAlert(
          'sensor-fault-vw',
          'FAULT',
          'Sensor Fault: Vehicle Washing',
          'Both high and low float switches are active simultaneously (subject to wiring confirmation).',
          'Inspect float switches and wiring on Vehicle Washing tank. Operation is blocked.'
        )
      );
      break;

    case 'mid_run_interruption':
      simState.interruptMidRun = true;
      break;

    case 'normal':
    default:
      break;
  }
}

function assertOnline() {
  if (simState.offline) {
    throw new ApiError(
      API_ERROR_TYPES.NETWORK,
      'Simulated ESP32 offline (connection unreachable)'
    );
  }
}

function advanceRunLifecycleIfNeeded() {
  if (simState.operationState === 'STARTING') {
    simState.runTick += 1;
    if (simState.runTick >= 1) {
      simState.operationState = 'RUNNING';
      simState.masterValveCommand = 'OPEN';
      simState.runTick = 0;
    }
  } else if (simState.operationState === 'RUNNING') {
    simState.runTick += 1;
    if (simState.interruptMidRun && simState.runTick >= 2) {
      simState.operationState = 'FAULT';
      simState.masterValveCommand = 'CLOSED';
      simState.operationMessage = {
        tone: 'fault',
        title: 'Operation Interrupted (Fault)',
        text: 'Controller halted operation mid-run due to simulated hardware fault.',
      };
      simState.alerts.push(
        buildAlert(
          'op-fail-midrun',
          'FAULT',
          'Operation Failure Mid-Run',
          'Treatment cycle stopped unexpectedly during RUNNING state.',
          'Inspect pump, source level, and piping before attempting another run.'
        )
      );
      simState.runTick = 0;
    } else if (!simState.interruptMidRun && simState.runTick >= 3) {
      simState.operationState = 'COMPLETED';
      simState.masterValveCommand = 'CLOSED';
      simState.operationMessage = {
        tone: 'ok',
        title: 'Operation Completed',
        text: 'Simulated treatment cycle completed normally.',
      };
      simState.runTick = 0;
    }
  }
}

export async function getStatus() {
  assertOnline();
  advanceRunLifecycleIfNeeded();

  let overallStatus = { label: 'Normal', tone: 'ok' };
  if (simState.emergencyStop || simState.operationState === 'FAULT') {
    overallStatus = { label: 'Fault / Safety Stop', tone: 'fault' };
  } else if (simState.alerts.some((a) => a.active && a.category === 'WARNING')) {
    overallStatus = { label: 'Warning', tone: 'warning' };
  } else if (simState.operationState === 'RUNNING') {
    overallStatus = { label: 'Running', tone: 'ok' };
  }

  return {
    connected: true,
    emergencyStop: simState.emergencyStop,
    overallStatus,
    timestamp: nowIso(),
  };
}

export async function getSensors() {
  assertOnline();
  return JSON.parse(JSON.stringify(simState.sensors));
}

export async function getOperation() {
  assertOnline();
  return {
    state: simState.operationState,
    selectedSource: simState.selectedSource,
    selectedDestination: simState.selectedDestination,
    masterValveCommand: simState.masterValveCommand,
    message: simState.operationMessage,
  };
}

export async function requestStart(payload) {
  assertOnline();

  if (simState.emergencyStop) {
    return {
      accepted: false,
      reason: 'Emergency stop is active on the ESP32.',
    };
  }

  if (simState.rejectNextStart) {
    const reason = 'Controller safety interlock rejected start request.';
    simState.alerts.push(
      buildAlert(
        'op-rejected-' + Date.now(),
        'WARNING',
        'Operation Rejected',
        `Start request rejected by controller: ${reason}`,
        'Verify source level, physical valves, and hardware interlocks.'
      )
    );
    return { accepted: false, reason };
  }

  simState.selectedSource = payload.source;
  simState.selectedDestination = payload.destination;
  simState.operationState = 'STARTING';
  simState.masterValveCommand = 'OPENING';
  simState.operationMessage = null;
  simState.runTick = 0;

  return { accepted: true, reason: null };
}

export async function requestStop() {
  assertOnline();
  simState.operationState = 'IDLE';
  simState.masterValveCommand = 'CLOSED';
  simState.runTick = 0;
  simState.operationMessage = {
    tone: 'warning',
    title: 'Operation Stopped',
    text: 'Stop requested by owner. Controller returned to IDLE.',
  };
  return { accepted: true };
}

export async function getAlerts() {
  assertOnline();
  return {
    alerts: JSON.parse(JSON.stringify(simState.alerts)),
  };
}

export async function getSystemInfo() {
  assertOnline();
  return {
    firmwareVersion: 'SIM-0.1.0',
    mode: 'simulation',
  };
}
