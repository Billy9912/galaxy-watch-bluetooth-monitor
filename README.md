# WatchLink — Galaxy Watch Bluetooth Monitor

A student-friendly Computer Networks project demonstrating Bluetooth Low Energy (BLE) device selection, a GATT connection, service discovery, characteristic reads and notifications, and a dashboard for the supported data.

## Run the project

Requirements: Node.js 18+ and a Chromium browser with Web Bluetooth support (Chrome or Edge).

1. Clone or download this repository.
2. Open a terminal in the project folder.
3. Run:

```bash
npm test
npm start
```

4. Open **http://localhost:4173** in Chrome or Edge.
5. Choose **Connect a watch** to open the browser Bluetooth chooser, or choose **Try demo mode** to see clearly labelled simulated readings.

Web Bluetooth requires HTTPS or localhost. Bluetooth must be enabled, and the user must choose and authorize the device in the browser prompt.

## Features

- Browser Bluetooth chooser and GATT connection.
- Disconnect-event handling and a connection activity log.
- Optional discovery of standard BLE services:
  - Battery Service `0x180F` / Battery Level `0x2A19`.
  - Heart Rate Service `0x180D` / Heart Rate Measurement `0x2A37`.
  - Device Information Service `0x180A` / Manufacturer `0x2A29`, Model `0x2A24`, Firmware `0x2A26`.
- 8-bit and 16-bit heart-rate measurement parsing.
- Battery reading and heart-rate notifications when exposed by the peripheral.
- Responsive dashboard, service discovery results and activity log.
- Demo mode for demonstrations without a physical watch.
- Automated tests using the Node.js built-in test runner; no app dependencies.

## Project structure

```text
.
├── index.html
├── styles.css
├── server.js
├── package.json
├── src/
│   ├── app.js
│   ├── bluetooth.js
│   └── parsers.js
├── test/
│   └── parsers.test.js
├── docs/
│   └── PROJECT_REPORT.md
└── .github/workflows/
    └── tests.yml
```

The accompanying [project report](docs/PROJECT_REPORT.md) describes the objective, architecture, BLE connection sequence, supported data, limitations and test approach.

## Testing

Run the automated suite with:

```bash
npm test
```

The tests verify heart-rate parsing (8-bit and 16-bit values, contact flags, invalid and truncated input) and battery parsing (boundary and invalid values). GitHub Actions runs the tests automatically on pushes and pull requests to `main`.

A local HTTP smoke test should also be performed by starting the server and checking that `http://localhost:4173` returns the app page.

## Samsung Galaxy Watch compatibility

This is a generic BLE GATT client, not a guarantee that every Galaxy Watch model or firmware exposes the standard services above to a browser. The app reports services as unavailable rather than inventing values. A physical watch test is needed to confirm actual pairing and readings.

Samsung Health measurements are generally synchronized through the paired Android phone. Access to additional health history such as steps, sleep or workouts would require a native Android companion using supported Samsung Health and/or Health Connect APIs with user permission. This web-only project does not claim to access those private data stores.

**Demo mode is simulated and must not be presented as live watch data.**

## References

- MDN: Web Bluetooth API — https://developer.mozilla.org/en-US/docs/Web/API/Web_Bluetooth_API
- MDN: `Bluetooth.requestDevice()` — https://developer.mozilla.org/en-US/docs/Web/API/Bluetooth/requestDevice
- Samsung Developer: Health Connect — https://developer.samsung.com/health/blog/en/accessing-samsung-health-data-through-health-connect
- Samsung Developer: Samsung Health Data SDK — https://developer.samsung.com/health/data/overview.html
