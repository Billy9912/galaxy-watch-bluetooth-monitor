import { parseBatteryLevel, parseHeartRateMeasurement } from './parsers.js';

export const BLE_UUIDS = Object.freeze({
  batteryService: 0x180f,
  batteryLevel: 0x2a19,
  heartRateService: 0x180d,
  heartRateMeasurement: 0x2a37,
  deviceInformationService: 0x180a,
  manufacturerName: 0x2a29,
  modelNumber: 0x2a24,
  firmwareRevision: 0x2a26
});

const textDecoder = new TextDecoder();

export function isWebBluetoothAvailable() {
  return typeof navigator !== 'undefined' && 'bluetooth' in navigator &&
    typeof navigator.bluetooth?.requestDevice === 'function';
}

function decodeText(dataView) {
  if (!(dataView instanceof DataView)) return '—';
  return textDecoder.decode(new Uint8Array(dataView.buffer, dataView.byteOffset, dataView.byteLength)).replace(/\0+$/g, '').trim() || '—';
}

export class WatchBluetoothClient extends EventTarget {
  constructor() {
    super();
    this.device = null;
    this.server = null;
    this.characteristics = new Map();
    this.services = [];
    this._onDisconnected = this._handleDisconnected.bind(this);
  }

  async connect() {
    if (!isWebBluetoothAvailable()) {
      throw new Error('Web Bluetooth is not available. Open this app in a supported Chromium browser over HTTPS or localhost.');
    }

    // requestDevice must be called from a user gesture. The user chooses the watch in the browser prompt.
    const device = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: [
        BLE_UUIDS.batteryService,
        BLE_UUIDS.heartRateService,
        BLE_UUIDS.deviceInformationService
      ]
    });

    this.device = device;
    this.device.addEventListener('gattserverdisconnected', this._onDisconnected);
    this.dispatchEvent(new CustomEvent('connecting', { detail: { name: device.name || 'Bluetooth device' } }));
    this.server = await device.gatt.connect();
    this.dispatchEvent(new CustomEvent('connected', { detail: { name: device.name || 'Bluetooth device' } }));
    await this.discover();
    return { name: device.name || 'Unknown Bluetooth device', services: this.services };
  }

  async _getService(uuid, label) {
    try {
      const service = await this.server.getPrimaryService(uuid);
      this.services.push({ uuid: typeof uuid === 'number' ? `0x${uuid.toString(16).padStart(4, '0')}` : uuid, label, available: true });
      return service;
    } catch (error) {
      if (error?.name !== 'NotFoundError') throw error;
      this.services.push({ uuid: `0x${uuid.toString(16).padStart(4, '0')}`, label, available: false });
      return null;
    }
  }

  async _readText(service, characteristicUuid, label) {
    try {
      const characteristic = await service.getCharacteristic(characteristicUuid);
      if (!characteristic.properties.read) return 'Not readable';
      const value = await characteristic.readValue();
      return decodeText(value);
    } catch (error) {
      if (error?.name === 'NotFoundError' || error?.name === 'NotSupportedError') return 'Not available';
      throw error;
    }
  }

  async discover() {
    if (!this.server?.connected) throw new Error('The Bluetooth connection is not active.');
    this.services = [];
    const results = { battery: null, heartRate: null, manufacturer: '—', model: '—', firmware: '—' };

    const batteryService = await this._getService(BLE_UUIDS.batteryService, 'Battery Service');
    if (batteryService) {
      try {
        const characteristic = await batteryService.getCharacteristic(BLE_UUIDS.batteryLevel);
        const previousCharacteristic = this.characteristics.get('battery');
        this.characteristics.set('battery', characteristic);
        if (characteristic.properties.read) {
          results.battery = parseBatteryLevel(await characteristic.readValue());
          this.dispatchEvent(new CustomEvent('battery', { detail: { value: results.battery } }));
        }
        if ((characteristic.properties.notify || characteristic.properties.indicate) && previousCharacteristic !== characteristic) {
          await characteristic.startNotifications();
          characteristic.addEventListener('characteristicvaluechanged', event => {
            try {
              const value = parseBatteryLevel(event.target.value);
              this.dispatchEvent(new CustomEvent('battery', { detail: { value } }));
            } catch (error) {
              this.dispatchEvent(new CustomEvent('warning', { detail: { message: `Could not parse battery data: ${error.message}` } }));
            }
          });
        }
      } catch (error) {
        this.dispatchEvent(new CustomEvent('warning', { detail: { message: `Battery service found, but its level could not be read: ${error.message}` } }));
      }
    }

    const heartService = await this._getService(BLE_UUIDS.heartRateService, 'Heart Rate Service');
    if (heartService) {
      try {
        const characteristic = await heartService.getCharacteristic(BLE_UUIDS.heartRateMeasurement);
        const previousCharacteristic = this.characteristics.get('heartRate');
        this.characteristics.set('heartRate', characteristic);
        const handleHeartRate = event => {
          try {
              const reading = parseHeartRateMeasurement(event.target.value);
            results.heartRate = reading.bpm;
            this.dispatchEvent(new CustomEvent('heartRate', { detail: reading }));
          } catch (error) {
            this.dispatchEvent(new CustomEvent('warning', { detail: { message: `Could not parse heart-rate data: ${error.message}` } }));
          }
        };
        if ((characteristic.properties.notify || characteristic.properties.indicate) && previousCharacteristic !== characteristic) {
          await characteristic.startNotifications();
          characteristic.addEventListener('characteristicvaluechanged', handleHeartRate);
        } else if (characteristic.properties.read) {
          handleHeartRate({ target: { value: await characteristic.readValue() } });
        }
      } catch (error) {
        this.dispatchEvent(new CustomEvent('warning', { detail: `Heart Rate service found, but measurement is unavailable: ${error.message}` }));
      }
    }

    const infoService = await this._getService(BLE_UUIDS.deviceInformationService, 'Device Information Service');
    if (infoService) {
      results.manufacturer = await this._readText(infoService, BLE_UUIDS.manufacturerName, 'manufacturer');
      results.model = await this._readText(infoService, BLE_UUIDS.modelNumber, 'model');
      results.firmware = await this._readText(infoService, BLE_UUIDS.firmwareRevision, 'firmware');
    }

    this.dispatchEvent(new CustomEvent('discovered', { detail: { ...results, services: this.services } }));
    return results;
  }

  async refresh() {
    return this.discover();
  }

  disconnect() {
    if (this.device?.gatt?.connected) this.device.gatt.disconnect();
    else this._handleDisconnected();
  }

  _handleDisconnected() {
    this.server = null;
    this.characteristics.clear();
    this.dispatchEvent(new Event('disconnected'));
  }
}