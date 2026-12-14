import { OPERATION_STATES } from './constants.js';

const S = OPERATION_STATES;

/**
 * Explicit allowed-transitions table for the operation state machine.
 * Any transition not listed here is rejected by the reducer.
 */
export const ALLOWED_TRANSITIONS = {
  [S.IDLE]: [S.IDLE, S.INSPECTION_REQUIRED, S.READY, S.FAULT, S.EMERGENCY_STOP, S.OFFLINE],
  [S.INSPECTION_REQUIRED]: [
    S.INSPECTION_REQUIRED,
    S.IDLE,
    S.READY,
    S.FAULT,
    S.EMERGENCY_STOP,
    S.OFFLINE,
  ],
  [S.READY]: [
    S.READY,
    S.IDLE,
    S.INSPECTION_REQUIRED,
    S.START_REQUESTED,
    S.FAULT,
    S.EMERGENCY_STOP,
    S.OFFLINE,
  ],
  [S.START_REQUESTED]: [
    S.START_REQUESTED,
    S.STARTING,
    S.RUNNING,
    S.READY,
    S.INSPECTION_REQUIRED,
    S.FAULT,
    S.EMERGENCY_STOP,
    S.OFFLINE,
  ],
  [S.STARTING]: [
    S.STARTING,
    S.RUNNING,
    S.STOP_REQUESTED,
    S.COMPLETED,
    S.FAULT,
    S.EMERGENCY_STOP,
    S.OFFLINE,
  ],
  [S.RUNNING]: [
    S.RUNNING,
    S.STOP_REQUESTED,
    S.COMPLETED,
    S.FAULT,
    S.EMERGENCY_STOP,
    S.OFFLINE,
  ],
  [S.STOP_REQUESTED]: [
    S.STOP_REQUESTED,
    S.IDLE,
    S.COMPLETED,
    S.FAULT,
    S.EMERGENCY_STOP,
    S.OFFLINE,
  ],
  [S.COMPLETED]: [
    S.COMPLETED,
    S.IDLE,
    S.INSPECTION_REQUIRED,
    S.READY,
    S.FAULT,
    S.EMERGENCY_STOP,
    S.OFFLINE,
  ],
  [S.FAULT]: [
    S.FAULT,
    S.IDLE,
    S.INSPECTION_REQUIRED,
    S.READY,
    S.EMERGENCY_STOP,
    S.OFFLINE,
  ],
  [S.EMERGENCY_STOP]: [
    S.EMERGENCY_STOP,
    S.IDLE,
    S.INSPECTION_REQUIRED,
    S.OFFLINE,
  ],
  [S.OFFLINE]: [
    S.OFFLINE,
    S.IDLE,
    S.INSPECTION_REQUIRED,
    S.READY,
    S.STARTING,
    S.RUNNING,
    S.STOP_REQUESTED,
    S.COMPLETED,
    S.FAULT,
    S.EMERGENCY_STOP,
  ],
};

export function canTransition(fromState, toState) {
  const allowed = ALLOWED_TRANSITIONS[fromState];
  if (!allowed) return false;
  return allowed.includes(toState);
}

export function transitionOperationState(fromState, toState) {
  if (!canTransition(fromState, toState)) {
    return fromState;
  }
  return toState;
}
