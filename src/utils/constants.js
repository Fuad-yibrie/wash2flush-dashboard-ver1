export const SOURCES = [
  { id: 'bathroom', label: 'Bathroom' },
  { id: 'laundry', label: 'Laundry' },
  { id: 'vehicleWash', label: 'Vehicle Washing' },
];

export const DESTINATIONS = [
  { id: 'toilet_flushing', label: 'Toilet Flushing Tank' },
  { id: 'utility_wash', label: 'Outdoor / Utility Outlet' },
];

export const OPERATION_STATES = {
  IDLE: 'IDLE',
  INSPECTION_REQUIRED: 'INSPECTION_REQUIRED',
  READY: 'READY',
  START_REQUESTED: 'START_REQUESTED',
  STARTING: 'STARTING',
  RUNNING: 'RUNNING',
  STOP_REQUESTED: 'STOP_REQUESTED',
  COMPLETED: 'COMPLETED',
  FAULT: 'FAULT',
  EMERGENCY_STOP: 'EMERGENCY_STOP',
  OFFLINE: 'OFFLINE',
};

export const CHECKLIST_ITEMS = [
  {
    id: 'sourceContainerInspected',
    label: 'Source container inspected',
    description: 'Owner-confirmed visual check of source container condition.',
  },
  {
    id: 'pretreatmentFilterChecked',
    label: 'Pretreatment screen / filter checked',
    description: 'Owner-confirmed check that screen/filter is clean and seated.',
  },
  {
    id: 'sourceOutletPipeChecked',
    label: 'Source outlet and pipe checked',
    description: 'Owner-confirmed check for blockages, leaks, or disconnections.',
  },
  {
    id: 'manualSourceValvePositioned',
    label: 'Manual source valve positioned',
    description: 'Owner-confirmed that the selected manual source valve is open.',
  },
  {
    id: 'manualDestinationValvePositioned',
    label: 'Intended destination valve positioned',
    description: 'Owner-confirmed that the manual destination valve is set.',
  },
  {
    id: 'destinationConfirmationCompleted',
    label: 'Destination confirmation completed',
    description: 'Owner-confirmed final check that destination is ready to receive.',
  },
];

export function getSourceLabel(sourceId) {
  return SOURCES.find((s) => s.id === sourceId)?.label || 'None selected';
}

export function getDestinationLabel(destinationId) {
  return DESTINATIONS.find((d) => d.id === destinationId)?.label || 'None selected';
}
