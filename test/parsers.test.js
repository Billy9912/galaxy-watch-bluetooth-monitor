import test from 'node:test';
import assert from 'node:assert/strict';
import { parseBatteryLevel, parseHeartRateMeasurement } from '../src/parsers.js';

const view = bytes => new DataView(Uint8Array.from(bytes).buffer);

test('parses an 8-bit heart-rate measurement', () => {
  const result = parseHeartRateMeasurement(view([0x00, 72]));
  assert.equal(result.bpm, 72);
  assert.equal(result.contactDetected, null);
  assert.equal(result.energyExpendedPresent, false);
  assert.equal(result.rrIntervalPresent, false);
});

test('parses a 16-bit heart-rate measurement and contact flag', () => {
  const result = parseHeartRateMeasurement(view([0x07, 0x2c, 0x01]));
  assert.equal(result.bpm, 300);
  assert.equal(result.contactDetected, true);
});

test('parses a no-contact-detected flag', () => {
  const result = parseHeartRateMeasurement(view([0x04, 80]));
  assert.equal(result.contactDetected, false);
});

test('rejects truncated 16-bit heart-rate data', () => {
  assert.throws(() => parseHeartRateMeasurement(view([0x01, 80])), RangeError);
});

test('rejects invalid heart-rate input', () => {
  assert.throws(() => parseHeartRateMeasurement('72'), TypeError);
});

test('parses battery values from 0 through 100', () => {
  assert.equal(parseBatteryLevel(view([0])), 0);
  assert.equal(parseBatteryLevel(view([87])), 87);
  assert.equal(parseBatteryLevel(view([100])), 100);
});

test('rejects invalid battery levels', () => {
  assert.throws(() => parseBatteryLevel(view([101])), RangeError);
  assert.throws(() => parseBatteryLevel(view([])), TypeError);
});