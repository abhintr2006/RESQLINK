import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';
import ts from 'typescript';

// Exercise the actual shared and mobile services without starting a native runtime.
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'expo-location') {
      const mock = [
        'export const Accuracy = { High: 4 };',
        'export const mock = {};',
        'export const getForegroundPermissionsAsync = () => mock.permission();',
        'export const requestForegroundPermissionsAsync = getForegroundPermissionsAsync;',
        'export const getCurrentPositionAsync = () => mock.position();',
      ].join('\n');
      return { shortCircuit: true, url: 'data:text/javascript,' + encodeURIComponent(mock) };
    }
    if (specifier === 'react-native') {
      return {
        shortCircuit: true,
        url: 'data:text/javascript,' + encodeURIComponent("export const Platform = { OS: 'android' };"),
      };
    }
    if (specifier === 'expo-constants') {
      return {
        shortCircuit: true,
        url: 'data:text/javascript,' + encodeURIComponent('export default { expoConfig: {} };'),
      };
    }
    if (specifier === 'expo-secure-store') {
      return {
        shortCircuit: true,
        url: 'data:text/javascript,' + encodeURIComponent('export const getItemAsync = async () => null; export const setItemAsync = async () => {}; export const deleteItemAsync = async () => {};'),
      };
    }
    if (specifier === '../utils/secureRandom' || specifier === './secureAuthStorage') {
      return next(specifier + '.ts', context);
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (!url.endsWith('.ts')) return next(url, context);
    const { outputText } = ts.transpileModule(readFileSync(new URL(url), 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    });
    return { format: 'module', source: outputText, shortCircuit: true };
  },
});
const { mock } = await import('expo-location');
const { acquireDualSampleLocationLock } = await import('../src/services/nativeLocation.ts');
const { TwilioSmsService } = await import('@resqlink/shared/services/twilioSmsService');
const { buildWsUrlFromApiBase, ResqLinkWebSocket, stripTrailingSlashes, updateAlertHistory } = await import('@resqlink/shared/services/wsClient');
const { DEFAULT_PRODUCTION_API_BASE_URL, getMobileApiBaseUrl, getMobileWsUrl, setRuntimeApiBaseUrl } = await import('../src/services/api.ts');
hooks.deregister();

const preset = { latitude: 12.88, longitude: 77.52 };
const coords = { latitude: 12.96, longitude: 77.61, accuracy: 6 };

test('denied permission and failed requests never verify a preset', async () => {
  for (const status of ['denied', 'granted']) {
    mock.permission = () => ({ status });
    mock.position = async () => { throw new Error('GPS unavailable'); };
    const { coordinate, lockState } = await acquireDualSampleLocationLock(preset);
    assert.equal(coordinate.provider, 'MANUAL_PRESET');
    assert.equal(lockState.isLocked, false);
    assert.equal(lockState.samples.length, 0);
    assert.equal(lockState.finalCoordinate, null);
    assert.match(TwilioSmsService.encodeSmsPayload('test', coordinate, 'STROKE'), /#ACC:MANUAL#/);
  }
});

test('a single device fix survives subsequent failures without becoming verified', async () => {
  mock.permission = () => ({ status: 'granted' });
  let calls = 0;
  mock.position = async () => {
    if (calls++) throw new Error('GPS unavailable');
    return { coords, timestamp: Date.now() };
  };
  const { coordinate, lockState } = await acquireDualSampleLocationLock(preset);
  assert.equal(coordinate.latitude, coords.latitude);
  assert.equal(lockState.isLocked, false);
  assert.equal(lockState.samples.length, 1);
});

test('only independent, accurate GPS readings can verify a location', async () => {
  mock.permission = () => ({ status: 'granted' });
  for (const kind of ['duplicate', 'inaccurate', 'good']) {
    const start = Date.now() - 3000;
    let count = 0;
    mock.position = async () => ({
      coords: { ...coords, accuracy: kind === 'inaccurate' ? null : 6 },
      timestamp: kind === 'duplicate' ? start : start + count++ * 500,
    });
    const { lockState } = await acquireDualSampleLocationLock(preset);
    assert.equal(lockState.isLocked, kind === 'good');
  }
});

test('dispatch survives a late duplicate of the creation response', () => {
  const created = { event: 'alert_created', data: { id: 'test', status: 'AWAITING_DISPATCH', statusTimestamps: {} } };
  const history = updateAlertHistory([], created);
  const dispatched = updateAlertHistory(history, {
    event: 'alert_dispatched',
    data: { alertId: 'test', status: 'DISPATCHED', dispatchedAt: '12:00', estimatedArrivalMinutes: 6 },
  });
  assert.equal(dispatched[0].status, 'DISPATCHED');
  assert.equal(dispatched[0].estimatedArrivalMinutes, 6);
  assert.equal(dispatched[0].statusTimestamps.dispatchedAt, '12:00');
  assert.equal(updateAlertHistory(dispatched, created), dispatched);
});

test('a socket becomes live only after authentication and ignores events after logout', async (t) => {
  let socket;
  const events = [];
  const statuses = [];
  const sent = [];
  const original = globalThis.WebSocket;
  globalThis.WebSocket = class {
    constructor() { socket = this; }
    send(text) { sent.push(text); }
    close() {}
  };
  const client = new ResqLinkWebSocket({
    wsUrl: 'ws://localhost/api/ws',
    getToken: async () => 'test-token',
    onEvent: (frame) => events.push(frame),
    onStatusChange: (value) => statuses.push(value),
  });
  t.after(() => {
    client.disconnect();
    globalThis.WebSocket = original;
  });
  client.connect();
  await socket.onopen();
  assert.deepEqual(sent, ['test-token']);
  assert.deepEqual(statuses, []);
  socket.onmessage({ data: JSON.stringify({ event: 'ready' }) });
  assert.deepEqual(statuses, [true]);
  const frame = { event: 'hospital_updated', data: { id: 'hospital', icuBedsAvailable: 4 } };
  socket.onmessage({ data: JSON.stringify(frame) });
  client.disconnect();
  socket.onmessage({ data: JSON.stringify(frame) });
  assert.deepEqual(events, [frame]);
  assert.deepEqual(statuses, [true, false]);
});

test('stripTrailingSlashes and buildWsUrlFromApiBase handle normal and long slash inputs cleanly', () => {
  assert.equal(stripTrailingSlashes('https://api.example.com///'), 'https://api.example.com');
  assert.equal(buildWsUrlFromApiBase('https://api.example.com/api///'), 'wss://api.example.com/api/ws');
  assert.equal(buildWsUrlFromApiBase('http://localhost:8000/'), 'ws://localhost:8000/api/ws');
  const pathological = `https://example.com/${'/'.repeat(50000)}x`;
  assert.equal(stripTrailingSlashes(pathological), pathological);
});

test('getMobileApiBaseUrl defaults to baked-in production URL in standalone builds and supports runtime overrides', (t) => {
  const prevEnv = process.env.EXPO_PUBLIC_API_BASE_URL;
  delete process.env.EXPO_PUBLIC_API_BASE_URL;
  setRuntimeApiBaseUrl(null);
  t.after(() => {
    setRuntimeApiBaseUrl(null);
    if (prevEnv === undefined) delete process.env.EXPO_PUBLIC_API_BASE_URL;
    else process.env.EXPO_PUBLIC_API_BASE_URL = prevEnv;
  });

  assert.equal(getMobileApiBaseUrl(), DEFAULT_PRODUCTION_API_BASE_URL);
  assert.equal(getMobileWsUrl(), 'wss://resqlink-backend.onrender.com/api/ws');

  setRuntimeApiBaseUrl('http://192.168.1.7:8000///');
  assert.equal(getMobileApiBaseUrl(), 'http://192.168.1.7:8000/api');
  assert.equal(getMobileWsUrl(), 'ws://192.168.1.7:8000/api/ws');
});
