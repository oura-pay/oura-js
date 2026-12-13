import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { verifyReturn } from '../src/returns.js';

const SECRET = 'whsec_test_secret';

function signed(over: Record<string, string> = {}): Record<string, string> {
  const p: Record<string, string> = {
    payment_id: 'pay_1', status: 'succeeded', amount: '12550', currency: 'NPR', method: 'esewa', reference: 'order_42',
    timestamp: String(Math.floor(Date.now() / 1000)), ...over,
  };
  const canonical = [p.payment_id, p.status, p.amount, p.currency, p.method ?? '', p.reference ?? '', p.timestamp].join('|');
  p.signature = createHmac('sha256', SECRET).update(canonical).digest('hex');
  return p;
}

test('accepts a fresh, untouched return (object or URLSearchParams)', () => {
  const p = signed();
  assert.equal(verifyReturn(p, SECRET), true);
  assert.equal(verifyReturn(new URLSearchParams(p), SECRET), true);
});

test('missing method and reference sign as empty strings', () => {
  const p = signed({ method: '', reference: '' });
  delete (p as Record<string, string | undefined>).method;
  delete (p as Record<string, string | undefined>).reference;
  assert.equal(verifyReturn(p, SECRET), true);
});

test('rejects a changed field, a wrong secret, an old timestamp and a repeated parameter', () => {
  assert.equal(verifyReturn({ ...signed(), status: 'failed' }, SECRET), false);
  assert.equal(verifyReturn({ ...signed(), amount: '100' }, SECRET), false);
  assert.equal(verifyReturn(signed(), 'whsec_wrong'), false);
  assert.equal(verifyReturn(signed({ timestamp: String(Math.floor(Date.now() / 1000) - 3600) }), SECRET), false);
  const qs = new URLSearchParams(signed());
  qs.append('status', 'succeeded');
  assert.equal(verifyReturn(qs, SECRET), false);
});
