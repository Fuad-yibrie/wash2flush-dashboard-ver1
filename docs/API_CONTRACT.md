# Wash2Flush ESP32 HTTP API Contract

> **STATUS: PROPOSED, to be confirmed with firmware team.**

## Transport & Polling
- Protocol: HTTP/1.1 REST over local Wi-Fi (no WebSockets).
- Base URL:
  - Development: Relative `/api/...` proxied by Vite to `VITE_ESP32_BASE_URL` (default `http://192.168.4.1`).
  - Production: Same-origin (`/api/...`) served directly by the ESP32.
- Polling Interval: `2000 ms` while browser tab is visible; paused when tab is hidden (`visibilitychange`).
- Timeout & Offline Handling: `3000 ms` per request (`AbortController`). After `2` consecutive failures (`TIMEOUT`, `NETWORK`, `HTTP_ERROR`, or `BAD_RESPONSE` / malformed JSON), the UI enters `OFFLINE` state and retries with exponential backoff up to `15000 ms`.

## Endpoints

### 1. `GET /api/status`
Returns overall controller health and emergency stop state.
```json
{
  "connected": true,
  "emergencyStop": false,
  "overallStatus": { "label": "Normal", "tone": "ok" },
  "timestamp": "2026-12-14T18:30:00.000Z"
}
```

### 2. `GET /api/sensors`
Returns float switch states for all three sources. Percentages are never returned or displayed.
```json
{
  "bathroom": { "high": false, "low": false, "sensorInstalled": true, "levelState": "BETWEEN_THRESHOLDS" },
  "laundry": { "high": false, "low": false, "sensorInstalled": true, "levelState": "BETWEEN_THRESHOLDS" },
  "vehicleWash": { "high": false, "low": false, "sensorInstalled": true, "levelState": "BETWEEN_THRESHOLDS" }
}
```
Allowed `levelState` values: `FULL`, `BETWEEN_THRESHOLDS`, `LOW`, `SENSOR_FAULT`.

### 3. `GET /api/operation`
Returns the controller's authoritative operation state and master valve command.
```json
{
  "state": "IDLE",
  "selectedSource": "bathroom",
  "selectedDestination": "toilet_flushing",
  "masterValveCommand": "CLOSED",
  "message": null
}
```
Allowed `state` values: `IDLE`, `STARTING`, `RUNNING`, `STOP_REQUESTED`, `COMPLETED`, `FAULT`, `EMERGENCY_STOP`.

### 4. `POST /api/operation/start`
Requests the ESP32 to start treatment. The ESP32 independently validates hardware safety. A `200 OK` does not prove operation started; the UI waits for `GET /api/operation` to report `STARTING` or `RUNNING`.
Request body:
```json
{
  "source": "bathroom",
  "destination": "toilet_flushing",
  "ownerConfirmations": {
    "sourceContainerInspected": true,
    "pretreatmentFilterChecked": true,
    "sourceOutletPipeChecked": true,
    "manualSourceValvePositioned": true,
    "manualDestinationValvePositioned": true,
    "destinationConfirmationCompleted": true
  }
}
```
Response:
```json
{ "accepted": true, "reason": null }
```
Or when rejected:
```json
{ "accepted": false, "reason": "Source is LOW or safety interlock active." }
```

### 5. `POST /api/operation/stop`
Requests an immediate software stop.
Response:
```json
{ "accepted": true }
```

### 6. `GET /api/alerts`
Returns active and recently cleared controller alerts.
```json
{
  "alerts": [
    {
      "id": "src-low-laundry",
      "category": "WARNING",
      "title": "Source LOW: Laundry",
      "meaning": "Laundry low-level float switch is active.",
      "action": "Wait for sufficient greywater or select another source.",
      "firstSeen": "2026-12-14T18:25:00.000Z",
      "active": true
    }
  ]
}
```
Categories: `INFO`, `WARNING`, `FAULT`.

### 7. `GET /api/system/info`
Returns firmware metadata.
```json
{
  "firmwareVersion": "0.1.0",
  "mode": "hardware"
}
```

## Error Codes
- `TIMEOUT`: Request exceeded `3000 ms`.
- `NETWORK`: Host unreachable / Wi-Fi disconnected.
- `HTTP_ERROR`: Non-2xx HTTP status (e.g., `400`, `500`, `503`).
- `BAD_RESPONSE`: Invalid JSON or missing required fields (treated as a communication fault).
