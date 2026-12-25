/** Parse the Bluetooth SIG Heart Rate Measurement (0x2A37) characteristic. */
export function parseHeartRateMeasurement(dataView) {
  if (!(dataView instanceof DataView) || dataView.byteLength < 2) {
    throw new TypeError('Heart-rate data must be a DataView containing at least two bytes.');
  }

  const flags = dataView.getUint8(0);
  const is16Bit = (flags & 0x01) !== 0;
  const minimumLength = is16Bit ? 3 : 2;
  if (dataView.byteLength < minimumLength) {
    throw new RangeError('Heart-rate measurement is shorter than indicated by its flags.');
  }

  const bpm = is16Bit ? dataView.getUint16(1, true) : dataView.getUint8(1);
  return {
    bpm,
    contactDetected: (flags & 0x06) === 0x06 ? true : (flags & 0x06) === 0x04 ? false : null,
    energyExpendedPresent: (flags & 0x08) !== 0,
    rrIntervalPresent: (flags & 0x10) !== 0
  };
}

/** Parse the standard Battery Level (0x2A19) characteristic. */
export function parseBatteryLevel(dataView) {
  if (!(dataView instanceof DataView) || dataView.byteLength < 1) {
    throw new TypeError('Battery data must be a DataView containing at least one byte.');
  }
  const level = dataView.getUint8(0);
  if (level > 100) throw new RangeError('Battery level must be between 0 and 100.');
  return level;
}