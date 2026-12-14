import {
  createContext,
  useCallback,
  useContext,
  useReducer,
  useRef,
} from 'react';
import * as hardwareService from '../services/hardwareService.js';
import { usePolling } from '../hooks/usePolling.js';
import { CHECKLIST_ITEMS, OPERATION_STATES } from '../utils/constants.js';
import { transitionOperationState } from '../utils/operationStateMachine.js';

const IS_SIMULATION = import.meta.env.VITE_USE_SIMULATION === 'true';

const AppContext = createContext(null);

function createEmptyChecklist() {
  return CHECKLIST_ITEMS.reduce((acc, item) => {
    acc[item.id] = false;
    return acc;
  }, {});
}

const initialState = {
  isConnected: false,
  consecutiveFailures: 0,
  lastUpdated: null,
  operationState: OPERATION_STATES.OFFLINE,
  overallStatus: { label: 'Connecting...', tone: 'neutral' },
  emergencyStop: false,
  masterValveCommand: 'CLOSED',
  sensors: {
    bathroom: { high: false, low: false, sensorInstalled: true, levelState: 'BETWEEN_THRESHOLDS' },
    laundry: { high: false, low: false, sensorInstalled: true, levelState: 'BETWEEN_THRESHOLDS' },
    vehicleWash: { high: false, low: false, sensorInstalled: true, levelState: 'BETWEEN_THRESHOLDS' },
  },
  alerts: [],
  selectedSource: 'bathroom',
  selectedDestination: 'toilet_flushing',
  checklist: createEmptyChecklist(),
  operationMessage: null,
};

function computeNextLocalIdleState(state) {
  const allConfirmed = CHECKLIST_ITEMS.every((i) => Boolean(state.checklist[i.id]));
  if (state.selectedSource && state.selectedDestination && allConfirmed) {
    return OPERATION_STATES.READY;
  }
  return OPERATION_STATES.INSPECTION_REQUIRED;
}

function appReducer(state, action) {
  switch (action.type) {
    case 'POLL_SUCCESS': {
      const { status, sensors, operation, alerts, timestamp } = action.payload;
      const controllerOp = operation.state;

      let nextOpState = controllerOp;
      if (
        controllerOp === OPERATION_STATES.IDLE &&
        state.operationState !== OPERATION_STATES.START_REQUESTED
      ) {
        nextOpState = computeNextLocalIdleState(state);
      }

      const resolvedOpState = transitionOperationState(state.operationState, nextOpState);

      return {
        ...state,
        isConnected: true,
        consecutiveFailures: 0,
        lastUpdated: timestamp,
        emergencyStop: Boolean(status.emergencyStop),
        overallStatus: status.overallStatus,
        sensors,
        masterValveCommand: operation.masterValveCommand || 'CLOSED',
        operationState: resolvedOpState,
        operationMessage: operation.message || state.operationMessage,
        alerts: alerts.alerts || [],
      };
    }

    case 'POLL_FAILURE': {
      const nextFailures = state.consecutiveFailures + 1;
      const markOffline = nextFailures >= 2;
      const offlineAlert = markOffline
        ? [
            {
              id: 'esp32-offline',
              category: 'FAULT',
              title: 'ESP32 Disconnected',
              meaning: 'The dashboard cannot reach the ESP32 controller over local Wi-Fi.',
              action:
                'Check Wi-Fi connection and ESP32 power. Live data is paused and Start is disabled.',
              firstSeen: state.lastUpdated || new Date().toISOString(),
              active: true,
            },
          ]
        : state.alerts;

      return {
        ...state,
        isConnected: markOffline ? false : state.isConnected,
        consecutiveFailures: nextFailures,
        operationState: markOffline
          ? transitionOperationState(state.operationState, OPERATION_STATES.OFFLINE)
          : state.operationState,
        alerts: offlineAlert,
      };
    }

    case 'SELECT_SOURCE': {
      const nextChecklist = createEmptyChecklist();
      const nextState = {
        ...state,
        selectedSource: action.sourceId,
        checklist: nextChecklist,
      };
      if (
        state.isConnected &&
        [
          OPERATION_STATES.IDLE,
          OPERATION_STATES.INSPECTION_REQUIRED,
          OPERATION_STATES.READY,
        ].includes(state.operationState)
      ) {
        nextState.operationState = transitionOperationState(
          state.operationState,
          OPERATION_STATES.INSPECTION_REQUIRED
        );
      }
      return nextState;
    }

    case 'SELECT_DESTINATION': {
      const nextChecklist = createEmptyChecklist();
      const nextState = {
        ...state,
        selectedDestination: action.destinationId,
        checklist: nextChecklist,
      };
      if (
        state.isConnected &&
        [
          OPERATION_STATES.IDLE,
          OPERATION_STATES.INSPECTION_REQUIRED,
          OPERATION_STATES.READY,
        ].includes(state.operationState)
      ) {
        nextState.operationState = transitionOperationState(
          state.operationState,
          OPERATION_STATES.INSPECTION_REQUIRED
        );
      }
      return nextState;
    }

    case 'TOGGLE_CHECKLIST_ITEM': {
      const nextChecklist = {
        ...state.checklist,
        [action.itemId]: !state.checklist[action.itemId],
      };
      const nextState = {
        ...state,
        checklist: nextChecklist,
      };
      if (
        state.isConnected &&
        [
          OPERATION_STATES.IDLE,
          OPERATION_STATES.INSPECTION_REQUIRED,
          OPERATION_STATES.READY,
        ].includes(state.operationState)
      ) {
        const target = computeNextLocalIdleState(nextState);
        nextState.operationState = transitionOperationState(state.operationState, target);
      }
      return nextState;
    }

    case 'START_REQUEST_SENT':
      return {
        ...state,
        operationState: transitionOperationState(
          state.operationState,
          OPERATION_STATES.START_REQUESTED
        ),
        operationMessage: {
          tone: 'warning',
          title: 'Start Requested',
          text: 'Waiting for ESP32 controller confirmation...',
        },
      };

    case 'START_REJECTED':
      return {
        ...state,
        operationState: transitionOperationState(
          state.operationState,
          computeNextLocalIdleState(state)
        ),
        operationMessage: {
          tone: 'fault',
          title: 'Operation Rejected by ESP32',
          text: action.reason || 'Controller rejected the start request.',
        },
      };

    case 'STOP_REQUEST_SENT':
      return {
        ...state,
        operationState: transitionOperationState(
          state.operationState,
          OPERATION_STATES.STOP_REQUESTED
        ),
        operationMessage: {
          tone: 'warning',
          title: 'Stop Requested',
          text: 'Waiting for ESP32 controller to stop operation...',
        },
      };

    case 'RESET_OPERATION_MESSAGE':
      return {
        ...state,
        operationMessage: null,
        operationState: transitionOperationState(
          state.operationState,
          computeNextLocalIdleState(state)
        ),
      };

    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const serviceRef = useRef(hardwareService);

  const getService = useCallback(async () => {
    if (IS_SIMULATION) {
      if (serviceRef.current === hardwareService) {
        serviceRef.current = await import('../services/simulationService.js');
      }
      return serviceRef.current;
    }
    return hardwareService;
  }, []);

  const pollNow = useCallback(async () => {
    const svc = await getService();
    try {
      const [status, sensors, operation, alerts] = await Promise.all([
        svc.getStatus(),
        svc.getSensors(),
        svc.getOperation(),
        svc.getAlerts(),
      ]);

      dispatch({
        type: 'POLL_SUCCESS',
        payload: {
          status,
          sensors,
          operation,
          alerts,
          timestamp: status.timestamp || new Date().toISOString(),
        },
      });
      return true;
    } catch {
      dispatch({ type: 'POLL_FAILURE' });
      return false;
    }
  }, [getService]);

  usePolling(pollNow, { intervalMs: 2000, maxBackoffMs: 15000 });

  const selectSource = useCallback((sourceId) => {
    dispatch({ type: 'SELECT_SOURCE', sourceId });
  }, []);

  const selectDestination = useCallback((destinationId) => {
    dispatch({ type: 'SELECT_DESTINATION', destinationId });
  }, []);

  const toggleChecklistItem = useCallback((itemId) => {
    dispatch({ type: 'TOGGLE_CHECKLIST_ITEM', itemId });
  }, []);

  const requestStart = useCallback(async () => {
    dispatch({ type: 'START_REQUEST_SENT' });
    try {
      const svc = await getService();
      const result = await svc.requestStart({
        source: state.selectedSource,
        destination: state.selectedDestination,
        ownerConfirmations: state.checklist,
      });

      if (!result.accepted) {
        dispatch({ type: 'START_REJECTED', reason: result.reason });
      }
      await pollNow();
    } catch (err) {
      dispatch({
        type: 'START_REJECTED',
        reason: err?.message || 'Failed to communicate start request to ESP32.',
      });
    }
  }, [state.selectedSource, state.selectedDestination, state.checklist, pollNow]);

  const requestStop = useCallback(async () => {
    dispatch({ type: 'STOP_REQUEST_SENT' });
    try {
      const svc = await getService();
      await svc.requestStop();
      await pollNow();
    } catch {
      dispatch({ type: 'POLL_FAILURE' });
    }
  }, [pollNow]);

  const resetOperation = useCallback(() => {
    dispatch({ type: 'RESET_OPERATION_MESSAGE' });
  }, []);

  const pretreatmentConfirmed = {
    [state.selectedSource]: Boolean(state.checklist.pretreatmentFilterChecked),
  };

  const value = {
    ...state,
    isSimulation: IS_SIMULATION,
    pretreatmentConfirmed,
    selectSource,
    selectDestination,
    toggleChecklistItem,
    requestStart,
    requestStop,
    resetOperation,
    pollNow,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppState must be used inside AppProvider');
  }
  return ctx;
}
