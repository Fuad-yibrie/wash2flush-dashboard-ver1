import http from 'node:http';

const PORT = Number(process.env.MOCK_ESP32_PORT || 4000);

const state = {
  emergencyStop: false,
  operationState: 'IDLE',
  selectedSource: 'bathroom',
  selectedDestination: 'toilet_flushing',
  masterValveCommand: 'CLOSED',
  operationMessage: null,
  rejectNextStart: false,
  runTick: 0,
  sensors: {
    bathroom: { high: false, low: false, sensorInstalled: true, levelState: 'BETWEEN_THRESHOLDS' },
    laundry: { high: false, low: false, sensorInstalled: true, levelState: 'BETWEEN_THRESHOLDS' },
    vehicleWash: { high: false, low: false, sensorInstalled: true, levelState: 'BETWEEN_THRESHOLDS' },
  },
  alerts: [],
};

function computeLevel(high, low) {
  if (high && low) return 'SENSOR_FAULT';
  if (high && !low) return 'FULL';
  if (!high && low) return 'LOW';
  return 'BETWEEN_THRESHOLDS';
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
  });
}

function advanceOperation() {
  if (state.operationState === 'STARTING') {
    state.runTick += 1;
    if (state.runTick >= 1) {
      state.operationState = 'RUNNING';
      state.masterValveCommand = 'OPEN';
      state.runTick = 0;
    }
  } else if (state.operationState === 'RUNNING') {
    state.runTick += 1;
    if (state.runTick >= 3) {
      state.operationState = 'COMPLETED';
      state.masterValveCommand = 'CLOSED';
      state.operationMessage = {
        tone: 'ok',
        title: 'Operation Completed',
        text: 'Mock ESP32 completed treatment cycle.',
      };
      state.runTick = 0;
    }
  }
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  const url = (req.url || '/').split('?')[0];

  if (req.method === 'GET' && url === '/api/status') {
    advanceOperation();
    let overallStatus = { label: 'Normal', tone: 'ok' };
    if (state.emergencyStop || state.operationState === 'FAULT') {
      overallStatus = { label: 'Fault / Safety Stop', tone: 'fault' };
    } else if (state.operationState === 'RUNNING') {
      overallStatus = { label: 'Running', tone: 'ok' };
    }
    sendJson(res, 200, {
      connected: true,
      emergencyStop: state.emergencyStop,
      overallStatus,
      timestamp: new Date().toISOString(),
    });
    return;
  }

  if (req.method === 'GET' && url === '/api/sensors') {
    sendJson(res, 200, state.sensors);
    return;
  }

  if (req.method === 'GET' && url === '/api/operation') {
    sendJson(res, 200, {
      state: state.operationState,
      selectedSource: state.selectedSource,
      selectedDestination: state.selectedDestination,
      masterValveCommand: state.masterValveCommand,
      message: state.operationMessage,
    });
    return;
  }

  if (req.method === 'POST' && url === '/api/operation/start') {
    const body = await readBody(req);
    const src = body.source;
    const sensor = state.sensors[src];

    if (state.emergencyStop) {
      sendJson(res, 200, { accepted: false, reason: 'Emergency stop is active on ESP32.' });
      return;
    }
    if (state.rejectNextStart) {
      state.rejectNextStart = false;
      state.alerts.push({
        id: 'op-rejected-' + Date.now(),
        category: 'WARNING',
        title: 'Operation Rejected',
        meaning: 'ESP32 hardware safety check rejected the start request.',
        action: 'Verify physical valves and source conditions before retrying.',
        firstSeen: new Date().toISOString(),
        active: true,
      });
      sendJson(res, 200, { accepted: false, reason: 'Hardware safety interlock rejected start.' });
      return;
    }
    if (!sensor || sensor.levelState === 'LOW' || sensor.levelState === 'SENSOR_FAULT') {
      sendJson(res, 200, {
        accepted: false,
        reason: `Source ${src} is ${sensor?.levelState || 'invalid'} and cannot be started.`,
      });
      return;
    }

    state.selectedSource = src;
    state.selectedDestination = body.destination || state.selectedDestination;
    state.operationState = 'STARTING';
    state.masterValveCommand = 'OPENING';
    state.operationMessage = null;
    state.runTick = 0;
    sendJson(res, 200, { accepted: true, reason: null });
    return;
  }

  if (req.method === 'POST' && url === '/api/operation/stop') {
    state.operationState = 'IDLE';
    state.masterValveCommand = 'CLOSED';
    state.runTick = 0;
    state.operationMessage = {
      tone: 'warning',
      title: 'Operation Stopped',
      text: 'Mock ESP32 stopped operation on owner request.',
    };
    sendJson(res, 200, { accepted: true });
    return;
  }

  if (req.method === 'GET' && url === '/api/alerts') {
    sendJson(res, 200, { alerts: state.alerts });
    return;
  }

  if (req.method === 'GET' && url === '/api/system/info') {
    sendJson(res, 200, {
      firmwareVersion: 'MOCK-ESP32-0.1.0',
      mode: 'mock-hardware',
    });
    return;
  }

  // Test control endpoint for automated/manual scenario switching
  if (req.method === 'POST' && url === '/_mock/control') {
    const body = await readBody(req);
    if (typeof body.emergencyStop === 'boolean') {
      state.emergencyStop = body.emergencyStop;
      if (body.emergencyStop) {
        state.operationState = 'EMERGENCY_STOP';
        state.masterValveCommand = 'CLOSED';
        state.alerts.push({
          id: 'estop-' + Date.now(),
          category: 'FAULT',
          title: 'Emergency Stop Active',
          meaning: 'Physical emergency stop is active on the controller.',
          action: 'Clear hazard and release emergency stop physically.',
          firstSeen: new Date().toISOString(),
          active: true,
        });
      } else {
        state.operationState = 'IDLE';
        state.alerts = state.alerts.map((a) =>
          a.title === 'Emergency Stop Active' ? { ...a, active: false } : a
        );
      }
    }
    if (typeof body.rejectNextStart === 'boolean') {
      state.rejectNextStart = body.rejectNextStart;
    }
    if (body.sensor && body.sensor.id && state.sensors[body.sensor.id]) {
      const { id, high, low } = body.sensor;
      state.sensors[id] = {
        high: Boolean(high),
        low: Boolean(low),
        sensorInstalled: true,
        levelState: computeLevel(Boolean(high), Boolean(low)),
      };
    }
    sendJson(res, 200, { ok: true, state });
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Mock ESP32 server listening on http://127.0.0.1:${PORT}`);
});
