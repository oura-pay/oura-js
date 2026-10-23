# @oura/sdk

Official Oura SDK for **Node.js / TypeScript** (server-side). This is also the
reference implementation that every other Oura SDK mirrors.

```bash
npm install @oura/sdk
```

> Requires Node 18+ (uses the built-in `fetch` and `node:crypto`).
> This package holds your **secret key** — use it only on a server, never in a browser.

## Accept a payment

```ts
import { Oura } from '@oura/sdk';

const oura = new Oura(process.env.OURA_SECRET_KEY!); // sk_live_… / sk_test_…

const payment = await oura.payments.create({
  amount: 1000,                 // paisa → NPR 10.00
  currency: 'NPR',
  methods: ['esewa', 'khalti', 'ime'],
  reference: 'order_1234',
  return_url: 'https://shop.example.com/return',
});

// Send the customer to Oura's hosted checkout:
redirect(payment.checkout_url);
```

`payments.create` auto-generates a UUID `Idempotency-Key`. Pass your own to make
a retry safe across process restarts:

```ts
await oura.payments.create(params, { idempotencyKey: `order_${orderId}` });
```

Other calls:

```ts
await oura.payments.retrieve('pay_123');
await oura.payments.list({ limit: 20, starting_after: 'pay_123' });
await oura.payments.cancel('pay_123');
await oura.balance(); // { available, pending, currency }
```

## Verify webhooks

```ts
import { webhooks } from '@oura/sdk';

// Express — note express.raw so the body is the exact bytes Oura signed.
app.post('/webhooks/oura', express.raw({ type: 'application/json' }), (req, res) => {
  try {
    const event = webhooks.constructEvent(
      req.body.toString('utf8'),
      req.header('X-Oura-Signature')!,
      process.env.OURA_WEBHOOK_SECRET!,
    );
    if (event.type === 'payment.succeeded') {
      // fulfil the order — event.data.payment_id
    }
    res.sendStatus(200);
  } catch {
    res.sendStatus(400); // bad signature → reject
  }
});
```

`webhooks.verify(raw, header, secret, tolerance = 300)` returns a boolean if you
prefer to branch yourself. Both use a constant-time comparison and reject stale
timestamps.

## Errors

Every non-2xx response throws `OuraError`:

```ts
import { OuraError } from '@oura/sdk';

try {
  await oura.payments.create({ amount: -1, methods: ['esewa'] });
} catch (e) {
  if (e instanceof OuraError) {
    console.error(e.code, e.status, e.message); // 'VALIDATION_ERROR', 400, '…'
  }
}
```

## Configuration

```ts
new Oura(key, {
  baseUrl: 'http://localhost:8080', // dev API; defaults to https://api.oura.com
  timeout: 30000,
  maxRetries: 2,                    // retries 429 / 5xx with backoff
});
```

## Develop

```bash
npm install
npm run typecheck
npm test        # webhook signature / replay / tamper tests
npm run build
```
