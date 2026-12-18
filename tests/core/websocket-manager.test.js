import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { WebSocketManager } from '../../src/core/websocket-manager.js';

test('WebSocketManager is a class (function)', () => {
  assert.equal(typeof WebSocketManager, 'function');
});

test('WebSocketManager constructs without crashing in Node (autoConnect: false)', () => {
  const wsm = new WebSocketManager({ url: 'wss://example.com', autoConnect: false });
  wsm.destroy();
  assert.equal(wsm._destroyed, true);
});

test('WebSocketManager has expected public API', () => {
  const wsm = new WebSocketManager({ url: 'wss://example.com', autoConnect: false });
  for (const method of ['connect', 'disconnect', 'send', 'on', 'off', 'destroy']) {
    assert.equal(typeof wsm[method], 'function', `missing method: ${method}`);
  }
  wsm.destroy();
});

test('WebSocketManager.on() registers handler and off() removes it', () => {
  const wsm = new WebSocketManager({ url: 'wss://example.com', autoConnect: false });
  const handler = () => {};
  wsm.on(handler);
  assert.equal(wsm._handlers.includes(handler), true);
  wsm.off(handler);
  assert.equal(wsm._handlers.includes(handler), false);
  wsm.destroy();
});

test('WebSocketManager.on() does not add duplicate handlers', () => {
  const wsm = new WebSocketManager({ url: 'wss://example.com', autoConnect: false });
  const handler = () => {};
  wsm.on(handler);
  wsm.on(handler);
  assert.equal(wsm._handlers.length, 1);
  wsm.destroy();
});

test('WebSocketManager legacy onMessage/offMessage aliases work', () => {
  const wsm = new WebSocketManager({ url: 'wss://example.com', autoConnect: false });
  assert.equal(typeof wsm.onMessage,  'function');
  assert.equal(typeof wsm.offMessage, 'function');
  wsm.destroy();
});

test('WebSocketManager.getStatus() returns disconnected in Node', () => {
  const wsm = new WebSocketManager({ url: 'wss://example.com', autoConnect: false });
  assert.equal(wsm.getStatus(), 'disconnected');
  wsm.destroy();
});

test('WebSocketManager.isConnected() returns false in Node', () => {
  const wsm = new WebSocketManager({ url: 'wss://example.com', autoConnect: false });
  assert.equal(wsm.isConnected(), false);
  wsm.destroy();
});

test('WebSocketManager.send() returns false when no socket in Node', () => {
  const wsm = new WebSocketManager({ url: 'wss://example.com', autoConnect: false });
  const sent = wsm.send({ type: 'ping' });
  assert.equal(sent, false);
  wsm.destroy();
});

test('WebSocketManager.destroy() is idempotent', () => {
  const wsm = new WebSocketManager({ url: 'wss://example.com', autoConnect: false });
  wsm.destroy();
  wsm.destroy();  // second call must not throw
  assert.equal(wsm._destroyed, true);
});

test('WebSocketManager options default to sensible values', () => {
  const wsm = new WebSocketManager({ url: 'wss://example.com', autoConnect: false });
  assert.equal(wsm.options.maxAttempts, 10);
  assert.equal(wsm.options.baseDelay, 2000);
  assert.equal(wsm.options.autoReconnect, true);
  assert.equal(wsm.options.useExponentialBackoff, true);
  assert.equal(wsm.options.trackEvents, false);
  assert.equal(wsm.options.enableAck, false);
  wsm.destroy();
});

test('peer data, failures and connection secrets stay out of console logs', t => {
  const messages = [];
  for (const level of ['log', 'error', 'warn']) {
    t.mock.method(console, level, (...args) => messages.push(args));
  }
  const original = globalThis.WebSocket;
  t.after(() => {
    if (original === undefined) delete globalThis.WebSocket;
    else globalThis.WebSocket = original;
  });
  globalThis.WebSocket = class {
    static OPEN = 1;
    readyState = 1;
    close() {}
    send() { throw new Error('private-send'); }
  };
  const manager = new WebSocketManager({ url: 'wss://example.test/?token=private-url', trackEvents: true });
  const socket = manager.ws;
  const received = [];
  manager.on(data => received.push(data));
  manager.on(() => { throw new Error('private-handler'); });
  socket.onopen();
  socket.onerror({ detail: 'private-error' });
  socket.onmessage({ data: 'private-frame' });
  socket.onmessage({ data: new Uint8Array() });
  socket.onmessage({ data: 'null' });
  for (let i = 0; i < 2; i++) socket.onmessage({ data: '{"event_id":"private-id"}' });
  assert.equal(manager.send({}), false);
  manager.destroy();
  assert.deepEqual(received.slice(2), [null, { event_id: 'private-id' }]);
  assert.doesNotMatch(JSON.stringify(messages), /private-/);
  assert.ok(messages.every(args => args.every(value => typeof value === 'string')));
});

test('tracked event IDs have bounded retention and numeric zero is acknowledged', () => {
  const manager = new WebSocketManager({ trackEvents: true, enableAck: true });
  const sent = [];
  manager.send = msg => sent.push(msg);
  const first = { event_id: 0, requires_ack: true };
  manager._handleMessage(first);
  manager._handleMessage(first);
  assert.deepEqual(sent, [{ type: 'ack', event_id: 0 }]);
  for (let id = 1; id <= 1024; id++) manager._handleMessage({ event_id: id });
  manager._handleMessage({ event_id: 'a'.repeat(257) });
  manager._handleMessage({ event_id: { value: 1 }, requires_ack: true });
  assert.equal(manager.processedEventIds.size, 1024);
  assert.equal(manager.processedEventIds.has(0), false);
  assert.equal(manager.processedEventIds.has(1), true);
  assert.equal(sent.length, 1);
  manager.destroy();
  assert.equal(manager.processedEventIds.size, 0);
});
