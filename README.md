# Galaxy Watch Bluetooth Monitor

A student project demonstrating Bluetooth Low Energy (BLE) communication with a smartwatch using the browser Web Bluetooth API.

## Download the complete source

Download and extract **GalaxyWatchBluetoothMonitor.zip** from this repository. It contains the complete application source, automated tests, project report, and GitHub Actions test workflow.

## Run locally

Requirements: Node.js 18+ and Chrome or Edge.

```bash
npm test
npm start
```

Open http://localhost:4173.

## Features

- BLE device chooser and GATT connection
- Battery Level, Heart Rate, and Device Information service discovery
- Live notifications when a compatible peripheral exposes them
- Demo mode with clearly labelled simulated values
- Automated parser tests

## Important compatibility note

This is a generic BLE GATT client. Not every Samsung Galaxy Watch model or firmware exposes these standard GATT services to third-party browser clients. A physical watch test is required to confirm live pairing and readings. Samsung Health history and other health metrics may require a native Android companion using supported Samsung Health / Health Connect APIs.

The project does not claim to have tested a physical watch. Demo-mode readings are simulated.

## Project test

Run `npm test` to execute the automated test suite.
