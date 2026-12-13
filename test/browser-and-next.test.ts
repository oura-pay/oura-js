// Shared checks for the browser helpers (React, Vue, Angular each ship a copy) and the Next.js route.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import * as react from '../packages/react/src/checkout.ts';
import * as vue from '../packages/vue/src/checkout.ts';
import * as angular from '../packages/angular/src/checkout.ts';
import { ouraWebhookRoute } from '../packages/nextjs/src/index.ts';

for (const [name, m] of Object.entries({ react, vue, angular })) {
  test(`${name}: buildCheckoutUrl uses the checkout_url as is, or builds one from paymentId + clientSecret`, () => {
    assert.equal(m.buildCheckoutUrl({ checkoutUrl: 'https://checkout.ourapayment.com/?paymentId=pay_1&clientSecret=abc' }), 'https://checkout.ourapayment.com/?paymentId=pay_1&clientSecret=abc');
    assert.equal(m.buildCheckoutUrl({ baseUrl: 'https://checkout.ourapayment.com', paymentId: 'pay_1', clientSecret: 'abc' }), 'https://checkout.ourapayment.com/?paymentId=pay_1&clientSecret=abc');
  });
  test(`${name}: refuses a secret API key and plain http`, () => {
    assert.throws(() => m.buildCheckoutUrl({ baseUrl: 'https://checkout.ourapayment.com', paymentId: 'pay_1', clientSecret: 'sk_live_abc' }));
    assert.throws(() => m.buildCheckoutUrl({ checkoutUrl: 'http://checkout.example.com/x' }));
  });
}

test('nextjs: the webhook route answers 200 for a signed event and 400 otherwise', async () => {
  const secret = 'whsec_next';
  const seen: string[] = [];
  const POST = ouraWebhookRoute({ secret, onEvent: (e) => { seen.push(e.type); } });
  const body = JSON.stringify({ id: 'evt_1', type: 'payment.succeeded', livemode: false, data: {} });
  const t = Math.floor(Date.now() / 1000);
  const sig = `t=${t},v1=${createHmac('sha256', secret).update(`${t}.${body}`).digest('hex')}`;
  const ok = await POST(new Request('https://shop.example/api/oura', { method: 'POST', body, headers: { 'x-oura-signature': sig } }));
  assert.equal(ok.status, 200);
  assert.deepEqual(seen, ['payment.succeeded']);
  const bad = await POST(new Request('https://shop.example/api/oura', { method: 'POST', body, headers: { 'x-oura-signature': `t=${t},v1=${'0'.repeat(64)}` } }));
  assert.equal(bad.status, 400);
});
