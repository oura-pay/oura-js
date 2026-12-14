import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { Oura, OuraError } from '../src/index.js';

type Seen = { method: string; url: string; headers: IncomingMessage['headers']; body: string };
const seen: Seen[] = [];
let respond: (req: Seen, res: ServerResponse) => void = (_q, res) => res.end('{}');

const server = createServer((req, res) => {
  let body = '';
  req.on('data', (c) => (body += c));
  req.on('end', () => {
    const s = { method: req.method!, url: req.url!, headers: req.headers, body };
    seen.push(s);
    res.setHeader('content-type', 'application/json');
    respond(s, res);
  });
});
await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
after(() => server.close());
const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
const oura = () => new Oura('sk_test_abc', { baseUrl: base, maxRetries: 2 });

test('create sends the key, an Idempotency-Key and the body', async () => {
  seen.length = 0;
  respond = (_q, res) => { res.statusCode = 201; res.end(JSON.stringify({ id: 'pay_1', checkout_url: 'https://checkout.ourapayment.com/x' })); };
  const p = await oura().payments.create({ amount: 5000, methods: ['esewa'], reference: 'o1' }, { idempotencyKey: 'order-o1' });
  assert.equal(p.id, 'pay_1');
  assert.equal(seen[0]!.method, 'POST');
  assert.equal(seen[0]!.url, '/v1/payments');
  assert.equal(seen[0]!.headers.authorization, 'Bearer sk_test_abc');
  assert.equal(seen[0]!.headers['idempotency-key'], 'order-o1');
  assert.match(String(seen[0]!.headers['user-agent']), /^ourapayment-node\//);
  assert.deepEqual(JSON.parse(seen[0]!.body), { amount: 5000, methods: ['esewa'], reference: 'o1' });
});

test('API errors become OuraError with code, status and request id', async () => {
  respond = (_q, res) => { res.statusCode = 400; res.setHeader('x-request-id', 'req_9'); res.end(JSON.stringify({ error: { code: 'VALIDATION_ERROR', message: 'amount must be positive' } })); };
  await assert.rejects(oura().payments.retrieve('pay_x'), (e: unknown) =>
    e instanceof OuraError && e.code === 'VALIDATION_ERROR' && e.status === 400 && e.requestId === 'req_9');
});

test('a GET is retried after a 503; a cancel (no key) is not', async () => {
  seen.length = 0;
  let n = 0;
  respond = (_q, res) => { n++; if (n === 1) { res.statusCode = 503; res.end('{}'); } else res.end(JSON.stringify({ data: [], has_more: false })); };
  const page = await oura().payments.list({ limit: 5 });
  assert.deepEqual(page, { data: [], has_more: false });
  assert.equal(seen.length, 2);
  assert.equal(seen[1]!.url, '/v1/payments?limit=5');

  seen.length = 0;
  respond = (_q, res) => { res.statusCode = 503; res.end('{}'); };
  await assert.rejects(oura().payments.cancel('pay_1'), (e: unknown) => e instanceof OuraError && e.status === 503);
  assert.equal(seen.length, 1);
});

test('refunds: create posts amount + reason with an Idempotency-Key; list reads them', async () => {
  seen.length = 0;
  respond = (q, res) => { res.statusCode = q.method === 'POST' ? 201 : 200; res.end(q.method === 'POST' ? JSON.stringify({ id: 'rf_1', object: 'refund' }) : JSON.stringify({ data: [] })); };
  const r = await oura().refunds.create('pay_1', { amount: 1000, reason: 'damaged' });
  assert.equal(r.id, 'rf_1');
  assert.equal(seen[0]!.url, '/v1/payments/pay_1/refunds');
  assert.ok(String(seen[0]!.headers['idempotency-key']).length >= 8);
  assert.deepEqual(JSON.parse(seen[0]!.body), { amount: 1000, reason: 'damaged' });
  assert.deepEqual(await oura().refunds.list('pay_1'), { data: [] });
});

test('defaults to https://api.ourapayment.com and refuses plain http elsewhere', () => {
  assert.throws(() => new Oura('sk_test_abc', { baseUrl: 'http://api.example.com' }), OuraError);
  assert.doesNotThrow(() => new Oura('sk_test_abc'));
});
