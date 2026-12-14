# ESP32 Deployment Guide (LittleFS)

## 1. Build & Prepare LittleFS Payload
Run the production ESP32 build (with `VITE_USE_SIMULATION=false` or unset in `.env`):

```bash
npm run build:esp32
```

This builds `dist/` with:
- Single JS bundle (`assets/app.js`) and single CSS bundle (`assets/app.css`)
- No sourcemaps, no external fonts, no CDN/internet requests
- Relative `./` asset paths
- `data/` folder containing both raw and `.gz` (level-9 gzip) files

## 2. Upload `data/` to ESP32 LittleFS
1. Copy the generated `data/` folder into your ESP32 firmware project root (PlatformIO or Arduino IDE).
2. Using **PlatformIO**:
   ```bash
   pio run --target uploadfs
   ```
   Or using **Arduino IDE**: use the ESP32 LittleFS Data Upload plugin (`Tools -> ESP32 Sketch Data Upload`).
3. Flash size / partition scheme: ensure your LittleFS partition is at least `512 kB` (the gzipped dashboard payload is under `100 kB`).

## 3. Serving Gzip Files & Headers on ESP32
When serving `.gz` files from LittleFS, the ESP32 HTTP server must send:
- `Content-Encoding: gzip`
- Correct `Content-Type`:
  - `.html` -> `text/html; charset=utf-8`
  - `.js` -> `application/javascript; charset=utf-8`
  - `.css` -> `text/css; charset=utf-8`
- Cache headers: `Cache-Control: no-store` for `/api/*` endpoints.

### Fallback to `index.html`
For any unknown non-`/api/*` GET route, fall back to serving `/index.html` (or `/index.html.gz` with `Content-Encoding: gzip` and `Content-Type: text/html; charset=utf-8`).

## 4. Wi-Fi Connection & Opening on Phone / Laptop
1. Power on the ESP32 controller.
2. On your phone or laptop, connect to the ESP32's local Wi-Fi Access Point (or local router SSID).
   - Default AP IP in `.env.example`: `http://192.168.4.1` (`[To be confirmed with hardware team]`).
3. Open a browser and navigate to `http://192.168.4.1`.
4. No internet connection is required.
