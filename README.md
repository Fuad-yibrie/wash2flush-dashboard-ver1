# Wash2Flush Dashboard

A local-Wi-Fi monitoring and operation dashboard for the **Wash2Flush** greywater treatment prototype, built to be served directly from an ESP32 microcontroller to a phone or laptop browser with zero internet access.

## Features
- **Dashboard**: Overall system status, ESP32 connection and last update time, current operation state, selected source/destination, master valve **COMMAND** status, source level warnings, and active alerts.
- **Source Monitoring**: Live float-switch readings (`high` / `low`) and computed level states (`FULL`, `BETWEEN_THRESHOLDS`, `LOW`, `SENSOR_FAULT`) for Bathroom, Laundry, and Vehicle Washing, plus owner-confirmed pretreatment status and per-source `sensorInstalled` support.
- **System Operation**: Step-by-step workflow with source selection, 6-item owner-confirmed inspection & manual valve checklist, destination selection, and Start/Stop requests.
- **Alerts & Safety**: Categorized alerts (`INFO`, `WARNING`, `FAULT`), persistent global banners for `OFFLINE` and `EMERGENCY_STOP`, and clear documentation that the physical emergency stop works independently of the website.
- **Maintenance & Information**: Filter cleaning, pretreatment inspection, pipe/valve checklist, operating instructions, and prototype limitations.
- **Simulation & Mock Hardware**: Built-in simulation mode (`VITE_USE_SIMULATION=true`) and a zero-dependency Node mock ESP32 server (`tools/mock-esp32/server.js`).

## Stack
- React 19 + Vite 6 + JavaScript + plain CSS + React hooks + Fetch API.
- Zero runtime dependencies beyond `react` and `react-dom`.
- No router library (state-based navigation), no external fonts, no CDNs.

## Setup
Repository: `https://github.com/Fuad-yibrie/wash2flush-dashboard-ver1.git` (`main`)

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start development server:
   ```bash
   npm run dev
   ```

## Scripts
- `npm run dev` — Start Vite dev server (with `/api` proxy to `VITE_ESP32_BASE_URL`).
- `npm run build` — Build production bundle into `dist/`.
- `npm run build:esp32` — Build production bundle and generate gzipped `data/` folder for ESP32 LittleFS.
- `npm run preview` — Preview the production `dist/` build locally.
- `npm run mock-esp32` — Start the local mock ESP32 HTTP server on `http://127.0.0.1:4000`.

## Environment Variables
- `VITE_ESP32_BASE_URL` — Target ESP32 URL for Vite's dev proxy (e.g. `http://192.168.4.1` or `http://127.0.0.1:4000` when using `mock-esp32`).
- `VITE_USE_SIMULATION` — Set to `true` to enable in-browser simulation data and the Developer Simulation Panel. Set to `false` (or omit) for production ESP32 builds so simulation code is excluded.

## Architecture & Operation States
- Four layers: Presentation, Application Logic (reducer + state machine), Communication (`api.js` + polling), and ESP32 Hardware. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
- Operation states: `IDLE`, `INSPECTION_REQUIRED`, `READY`, `START_REQUESTED`, `STARTING`, `RUNNING`, `STOP_REQUESTED`, `COMPLETED`, `FAULT`, `EMERGENCY_STOP`, `OFFLINE`.

## Safety & Limitations
- **The ESP32 handles hardware safety independently.** This website is never the sole safety barrier.
- Manual valves and inspections are **owner-confirmed**, never electronically verified.
- Clicking **Request Start** never sets the UI to `RUNNING` locally; `RUNNING` is shown only when reported by the ESP32.
- If the ESP32 is unreachable, the UI enters `OFFLINE`, hides stale readings, disables Start, and keeps retrying.
- **This dashboard does not certify water quality.**

## Documentation
- [Architecture](docs/ARCHITECTURE.md)
- [Proposed ESP32 API Contract](docs/API_CONTRACT.md)
- [ESP32 Deployment Guide](docs/DEPLOYMENT.md)
- [Hardware Test Log](docs/HARDWARE_TEST_LOG.md)
- [Project Rules](PROJECT_RULES.md)
