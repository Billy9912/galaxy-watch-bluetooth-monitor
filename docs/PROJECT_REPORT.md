# Project Report: Bluetooth Communication with a Smartwatch

## 1. Project objective

The objective is to create a browser application that demonstrates how a client discovers a Bluetooth Low Energy device, establishes a Generic Attribute Profile (GATT) connection, retrieves supported characteristics, and presents the data to a user. The selected use case is a Samsung Galaxy Watch, while the implementation remains compatible with any BLE peripheral that exposes the checked standard services.

## 2. System design

**Frontend:** HTML, CSS and JavaScript. The dashboard displays connection state, device information, battery percentage, heart rate, discovered services, and connection events.

**Communication layer:** Web Bluetooth API. The browser handles scanning / device selection and explicit permission. JavaScript calls `BluetoothDevice.gatt.connect()`, discovers primary services, then reads or subscribes to characteristics.

**Data layer:** The parser module converts the standard Heart Rate Measurement byte format into BPM and decodes Battery Level as a percentage. No personal data is uploaded to a server.

## 3. Connection sequence

1. User clicks the connect button.
2. Browser displays a Bluetooth device chooser.
3. User selects a nearby BLE device and authorizes access.
4. The client opens a GATT connection.
5. The client discovers Battery, Heart Rate and Device Information services.
6. The app reads readable characteristics and subscribes to notifications when supported.
7. Values appear in the dashboard; disconnect events update the connection indicator.

## 4. Supported information

| Information | GATT service | Characteristic | Method |
|---|---|---|---|
| Battery percentage | Battery `0x180F` | Battery Level `0x2A19` | Read; notifications if offered |
| Heart rate | Heart Rate `0x180D` | Heart Rate Measurement `0x2A37` | Notifications / read if offered |
| Manufacturer | Device Information `0x180A` | Manufacturer Name `0x2A29` | Read |
| Model | Device Information `0x180A` | Model Number `0x2A24` | Read |
| Firmware | Device Information `0x180A` | Firmware Revision `0x2A26` | Read |

## 5. Important Galaxy Watch limitation

A browser can connect only to BLE services made available by the selected device. It cannot automatically read every metric shown in the Samsung Health application. Samsung documents the Galaxy Watch health-data path as watch-to-Samsung-Health-on-phone, with optional synchronization from Samsung Health to Health Connect on Android. Therefore, watch-specific access to steps, sleep and historical health data requires an Android integration layer and the user's permission. The current project is a transparent Web Bluetooth demonstration, not a replacement for Samsung Health.

## 6. Testing strategy

Automated tests validate the byte parsers independently from hardware. Manual integration testing must be done on the target browser and physical watch (or a BLE test peripheral). A successful GATT connection does not imply that every optional service exists. The expected result for a missing service is a visible **NOT FOUND** state, not fabricated values.

## 7. Test results

The automated Node.js test suite has **7 passing tests and 0 failures**. It checks 8-bit and 16-bit heart-rate payloads, contact flags, truncated and invalid heart-rate input, and battery boundaries (0%, 87%, and 100%) plus invalid values. A local HTTP smoke test also returned `200 OK` for the application home page. These tests do not simulate a real Bluetooth radio or prove Galaxy Watch compatibility.

## 8. Conclusion

The project demonstrates the main BLE client workflow and the conversion of GATT characteristic values into dashboard information. Its modular design separates the browser connection logic, BLE data parsers and user interface. A future version can add a native Android companion using Health Connect to pass authorized Samsung Health metrics to the web frontend.