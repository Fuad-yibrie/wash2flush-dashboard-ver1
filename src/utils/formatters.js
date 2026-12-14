export function formatTimestamp(isoOrMs) {
  if (!isoOrMs) return 'Never';
  const date = new Date(isoOrMs);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function getOperationTone(operationState) {
  switch (operationState) {
    case 'RUNNING':
    case 'COMPLETED':
    case 'READY':
      return 'ok';
    case 'INSPECTION_REQUIRED':
    case 'START_REQUESTED':
    case 'STARTING':
    case 'STOP_REQUESTED':
      return 'warning';
    case 'FAULT':
    case 'EMERGENCY_STOP':
    case 'OFFLINE':
      return 'fault';
    case 'IDLE':
    default:
      return 'neutral';
  }
}
