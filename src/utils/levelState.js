/**
 * Pure function to compute tank level state from two float switches.
 * Never returns percentages.
 *
 * Truth table:
 * - high active + low inactive   => FULL
 * - high inactive + low inactive => BETWEEN_THRESHOLDS
 * - high inactive + low active   => LOW
 * - high active + low active     => SENSOR_FAULT (subject to wiring confirmation)
 */
export const LEVEL_STATES = {
  FULL: 'FULL',
  BETWEEN_THRESHOLDS: 'BETWEEN_THRESHOLDS',
  LOW: 'LOW',
  SENSOR_FAULT: 'SENSOR_FAULT',
};

export function computeLevelState(highActive, lowActive) {
  const high = Boolean(highActive);
  const low = Boolean(lowActive);

  if (high && low) {
    return LEVEL_STATES.SENSOR_FAULT;
  }
  if (high && !low) {
    return LEVEL_STATES.FULL;
  }
  if (!high && low) {
    return LEVEL_STATES.LOW;
  }
  return LEVEL_STATES.BETWEEN_THRESHOLDS;
}

export function getLevelStateMeta(levelState) {
  switch (levelState) {
    case LEVEL_STATES.FULL:
      return {
        label: 'FULL',
        tone: 'warning',
        selectable: true,
        warning: 'High-level switch active. Container is full.',
      };
    case LEVEL_STATES.BETWEEN_THRESHOLDS:
      return {
        label: 'BETWEEN_THRESHOLDS',
        tone: 'ok',
        selectable: true,
        warning: null,
      };
    case LEVEL_STATES.LOW:
      return {
        label: 'LOW',
        tone: 'fault',
        selectable: false,
        blockReason: 'Source is LOW. Cannot be selected or started.',
      };
    case LEVEL_STATES.SENSOR_FAULT:
    default:
      return {
        label: 'SENSOR_FAULT',
        tone: 'fault',
        selectable: false,
        blockReason:
          'High and low switches are both active (SENSOR_FAULT, subject to wiring confirmation). Operation blocked.',
      };
  }
}
