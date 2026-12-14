# Wash2Flush Dashboard — Project Rules

## Purpose
A local-network web dashboard for one owner to monitor and operate a greywater treatment prototype from a phone or laptop over local Wi-Fi. An ESP32 serves the built site and handles all hardware safety independently.

## Tech Stack
- React + Vite + JavaScript + plain CSS + React hooks + Fetch API.
- No Redux, no Tailwind, no UI libraries, no TypeScript, no extra runtime packages.
- No router library: use simple state-based navigation.
- Vite `base: './'`.
- No external fonts, CDNs, or internet requests. The site must work completely offline.

## Folder Structure
- `src/components/{common,dashboard,sources,operation,alerts}`
- `src/layouts/MainLayout.jsx`
- `src/pages/{Dashboard,SourceMonitoring,SystemOperation,AlertsSafety,Maintenance}.jsx`
- `src/services/{api.js,hardwareService.js,simulationService.js}`
- `src/hooks`
- `src/context`
- `src/utils`
- `src/styles`

## Design Rules
- Colors:
  - Forest Green `#244A3A` (navigation, main buttons)
  - Sage Green `#8FAE9B` (secondary, highlights)
  - Warm Ivory `#F7F3E8` (background)
  - Charcoal `#26312D` (text)
  - White `#FFFFFF` (cards)
  - Red, amber, and green ONLY for real system states.
- Thin borders, simple inline SVG line icons, consistent spacing, system font stack.
- No gradients, neon, glass effects, or decorative animation.
- Mobile-first:
  - Phone: compact top header, fixed bottom navigation, stacked cards, buttons >= 44px tall, no horizontal scrolling, important alerts always visible.
  - Desktop: left sidebar, card grid.

## Safety & Truthfulness Rules (Never Break)
1. The website is never the only thing preventing unsafe operation. The ESP32 checks hardware safety independently.
2. Manual valves and inspections are **owner-confirmed**, never "verified".
3. Clicking Start does not make the UI show `RUNNING`. Show `RUNNING` only when the controller reports it.
4. If the ESP32 is unreachable: show `OFFLINE`, show last successful update time, stop presenting old data as current, disable start, keep retrying.
5. Never treat a successful HTTP `POST` as proof the physical action happened.
6. Never claim water quality is certified.
7. Never invent technical specifications; mark unknowns as `[To be confirmed with hardware team]`.
8. Never show percentage tank levels.

## Level State Logic (`src/utils/levelState.js`)
- `high` active + `low` inactive = `FULL` (warning, can still be selected unless blocked by other fault)
- `high` inactive + `low` inactive = `BETWEEN_THRESHOLDS`
- `high` inactive + `low` active = `LOW` (must not be started / selected)
- `high` active + `low` active = `SENSOR_FAULT` (subject to wiring confirmation; blocks operation)

## Operation States
`IDLE`, `INSPECTION_REQUIRED`, `READY`, `START_REQUESTED`, `STARTING`, `RUNNING`, `STOP_REQUESTED`, `COMPLETED`, `FAULT`, `EMERGENCY_STOP`, `OFFLINE`.
Enforce transitions with a single reducer and an allowed-transitions table.

## Simulation & Build Rules
- `hardwareService.js` and `simulationService.js` must expose identical function names and return shapes.
- `VITE_USE_SIMULATION` chooses which service is used.
- When simulation is on, show a `SIMULATION DATA` badge everywhere data appears, plus a developer-only Simulation Panel.
- When `VITE_USE_SIMULATION=false`, the Simulation Panel and simulation code must be tree-shaken out of the production build.
- Production build: single small JS + CSS bundle, no sourcemaps, no unused assets, gzipped, plus `data/` folder ready for ESP32 LittleFS upload.

## Out of Scope
User accounts, login, cloud database, online hosting, charts/history, destination level monitoring, flow measurement, automatic manual-valve control, native app.
