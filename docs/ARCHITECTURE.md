# Wash2Flush Dashboard Architecture

## Four-Layer Architecture

1. **Presentation Layer (`src/pages/`, `src/components/`, `src/layouts/`, `src/styles/`)**
   - Pure UI components styled with CSS custom properties (`tokens.css`).
   - Mobile-first layout: compact top header + fixed bottom navigation on phones, left sidebar + card grid on desktop.
   - Displays `SIMULATION DATA` badges whenever simulation mode is active.

2. **Application Logic Layer (`src/context/AppContext.jsx`, `src/utils/`)**
   - Single React Context + `useReducer` holding connection state, sensors, operation state, alerts, owner selections, and checklist confirmations.
   - Enforces valid state transitions through `ALLOWED_TRANSITIONS` in `src/utils/operationStateMachine.js`.
   - Computes tank level states (`FULL`, `BETWEEN_THRESHOLDS`, `LOW`, `SENSOR_FAULT`) via the pure function `computeLevelState` in `src/utils/levelState.js`.

3. **Communication Layer (`src/services/`, `src/hooks/usePolling.js`)**
   - `api.js`: Fetch wrapper with `AbortController` timeout (`3000 ms`), typed errors (`TIMEOUT`, `NETWORK`, `HTTP_ERROR`, `BAD_RESPONSE`), and schema validation.
   - `hardwareService.js` & `simulationService.js`: Identical function signatures and return shapes; selected at build time via `VITE_USE_SIMULATION`.
   - `usePolling.js`: Polls every `2000 ms`, pauses when `document.hidden` is true, and applies exponential backoff on repeated failures.

4. **ESP32 Hardware Layer (External Controller)**
   - Serves the built static dashboard from LittleFS over local Wi-Fi.
   - Independently enforces all physical safety interlocks (float switches, pump protection, physical emergency stop) and exposes `/api/*` REST endpoints.

## Path From Button Click to Controller Response

1. Owner selects source, destination, and confirms all 6 checklist items on `SystemOperation`.
2. Owner clicks **Request Start**.
3. `AppContext` dispatches `START_REQUEST_SENT` -> state transitions `READY -> START_REQUESTED` (it does **not** jump to `RUNNING`).
4. `hardwareService.requestStart(...)` sends `POST /api/operation/start` via `apiRequest`.
5. If the ESP32 rejects the request (`accepted: false`), `AppContext` dispatches `START_REJECTED` with the controller's reason.
6. If accepted (`accepted: true`), the UI waits for the next `GET /api/operation` poll. Only when the ESP32 reports `STARTING` or `RUNNING` does the reducer transition the UI to `STARTING` -> `RUNNING`.
