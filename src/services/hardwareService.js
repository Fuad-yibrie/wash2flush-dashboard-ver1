import { apiRequest } from './api.js';

function isValidSensorEntry(entry) {
  return (
    entry &&
    typeof entry === 'object' &&
    typeof entry.high === 'boolean' &&
    typeof entry.low === 'boolean' &&
    typeof entry.levelState === 'string'
  );
}

function validateSensors(data) {
  return (
    isValidSensorEntry(data.bathroom) &&
    isValidSensorEntry(data.laundry) &&
    isValidSensorEntry(data.vehicleWash)
  );
}

function validateStatus(data) {
  return (
    typeof data.connected === 'boolean' &&
    typeof data.emergencyStop === 'boolean' &&
    data.overallStatus &&
    typeof data.overallStatus.label === 'string' &&
    typeof data.overallStatus.tone === 'string'
  );
}

function validateOperation(data) {
  return typeof data.state === 'string' && typeof data.masterValveCommand === 'string';
}

function validateAlerts(data) {
  return Array.isArray(data.alerts);
}

export async function getStatus() {
  return apiRequest('/api/status', { validate: validateStatus });
}

export async function getSensors() {
  return apiRequest('/api/sensors', { validate: validateSensors });
}

export async function getOperation() {
  return apiRequest('/api/operation', { validate: validateOperation });
}

export async function requestStart(payload) {
  return apiRequest('/api/operation/start', {
    method: 'POST',
    body: payload,
    validate: (data) => typeof data.accepted === 'boolean',
  });
}

export async function requestStop() {
  return apiRequest('/api/operation/stop', {
    method: 'POST',
    body: {},
    validate: (data) => typeof data.accepted === 'boolean',
  });
}

export async function getAlerts() {
  return apiRequest('/api/alerts', { validate: validateAlerts });
}

export async function getSystemInfo() {
  return apiRequest('/api/system/info');
}
