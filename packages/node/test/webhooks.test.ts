import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { verify, constructEvent } from '../src/webhooks.js';

const SECRET = 'whsec_test_secret_key_123456789';

function sign(payload: string, ts: number, secret = SECRET): string {
  const v1 = createHmac('sha256', secret).update(`${ts}.${payload}`).digest('hex');
  return `t=${ts},v1=${v1}`;
}

test('accepts a valid, fresh signature', () => {
  const payload = JSON.stringify({ id: 'evt_1', type: 'payment.succeeded' });
  const ts = Math.floor(Date.now() / 1000);
  assert.equal(verify(payload, sign(payload, ts), SECRET), true);
});

test('rejects a tampered payload', () => {
  const payload = JSON.stringify({ id: 'evt_1', type: 'payment.succeeded' });
  const ts = Math.floor(Date.now() / 1000);
  const header = sign(payload, ts);
  assert.equal(verify(payload + ' ', header, SECRET), false);
});

test('rejects a wrong secret', () => {
  const payload = '{}';
  const ts = Math.floor(Date.now() / 1000);
  assert.equal(verify(payload, sign(payload, ts), 'wrong'), false);
});

test('rejects an expired timestamp (replay)', () => {
  const payload = '{}';
  const ts = Math.floor(Date.now() / 1000) - 600;
  assert.equal(verify(payload, sign(payload, ts), SECRET), false);
});

test('rejects malformed header', () => {
  assert.equal(verify('{}', 'garbage', SECRET), false);
  assert.equal(verify('{}', '', SECRET), false);
});

test('constructEvent returns parsed event on success', () => {
  const payload = JSON.stringify({ id: 'evt_9', type: 'payment.failed', data: { payment_id: 'pay_1' } });
  const ts = Math.floor(Date.now() / 1000);
  const event = constructEvent(payload, sign(payload, ts), SECRET);
  assert.equal(event.id, 'evt_9');
  assert.equal(event.type, 'payment.failed');
});

test('constructEvent throws on bad signature', () => {
  assert.throws(() => constructEvent('{}', 't=1,v1=deadbeef', SECRET), /signature/i);
});

test('accepts any matching v1 while a secret is being rotated', () => {
  const payload = JSON.stringify({ id: 'evt_2', type: 'payment.succeeded' });
  const ts = Math.floor(Date.now() / 1000);
  const good = sign(payload, ts).split('v1=')[1];
  const other = sign(payload, ts, 'whsec_other').split('v1=')[1];
  assert.equal(verify(payload, `t=${ts},v1=${other},v1=${good}`, SECRET), true);
  assert.equal(verify(payload, `t=${ts},v1=${good},v1=${other}`, SECRET), true);
  assert.equal(verify(payload, `t=${ts},v1=${other}`, SECRET), false);
});
