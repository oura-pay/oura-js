# @ourapayment/node

Node.js and TypeScript SDK for [OuraPayment](https://ourapayment.com): take eSewa, Khalti and Fonepay
payments in Nepal with one integration. Server-side only: it holds your secret key.

```bash
npm install @ourapayment/node
```

Needs Node 20 or later. The package is ESM; from CommonJS on Node 20.19+ `require()` works too.

## Take a payment

```ts
import { Oura } from '@ourapayment/node';

const oura = new Oura(process.env.OURA_SECRET_KEY!); // sk_test_… or sk_live_…

const payment = await oura.payments.create(
  {
    amount: 125050, // paisa: NPR 1,250.50
    methods: ['esewa', 'khalti', 'fonepay'],
    reference: 'order_1234',
    return_url: 'https://shop.example.com/oura/return',
  },
  { idempotencyKey: 'order_1234' }, // optional: makes a retry return the same payment
);

// Send the customer to the hosted payment page:
res.redirect(payment.checkout_url);
```

Checkout shows only the methods your account can take right now. Through `khalti` the customer can also
pay with connectIPS, mobile banking or a card.

Other calls:

```ts
await oura.payments.retrieve('pay_…');
await oura.payments.list({ limit: 20, starting_after: 'pay_…' }); // { data, has_more }
await oura.payments.cancel('pay_…'); // only while not paid

await oura.refunds.create('pay_…', { amount: 5000, reason: 'damaged item' });
await oura.refunds.list('pay_…'); // { data }
```

## Confirm the payment with the webhook

The webhook is the reliable confirmation: it arrives even if the customer closes the browser. Verify it
against the **raw** request body.

```ts
import express from 'express';
import { webhooks } from '@ourapayment/node';

app.post('/oura/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  let event;
  try {
    event = webhooks.constructEvent(req.body.toString('utf8'), req.header('x-oura-signature') ?? '', process.env.OURA_WEBHOOK_SECRET!);
  } catch {
    return res.sendStatus(400);
  }
  if (event.type === 'payment.succeeded') {
    // Mark the order event.data.reference as paid, once. Check event.data.amount matches the order.
  }
  res.sendStatus(200);
});
```

Event types: `payment.succeeded`, `payment.failed`, `payment.expired`, `payment.cancelled`, and for refunds
`refund.succeeded`, `refund.failed` and `refund.manual_required` (eSewa and Fonepay: finish it in their portal).

## Check the return URL

When the customer comes back, Oura adds signed parameters to your `return_url`. Check them before you show
"paid", and find the order by `payment_id` or `reference`, never by a parameter you added yourself.

```ts
import { verifyReturn } from '@ourapayment/node';

app.get('/oura/return', (req, res) => {
  const ok = verifyReturn(new URL(req.url, 'https://shop.example.com').searchParams, process.env.OURA_WEBHOOK_SECRET!);
  if (!ok) return res.status(400).send('Invalid return');
  // req.query.status is now trustworthy for display. The webhook still marks the order paid.
});
```

## Errors

Every failed call throws `OuraError` with `code` (for example `VALIDATION_ERROR`, `UNAUTHORIZED`,
`CONFLICT`, `RATE_LIMITED`), `status`, `message` and `requestId`. Reads and calls with an Idempotency-Key are
retried twice on network errors, 429 and 5xx.

```ts
new Oura(key, { baseUrl: 'https://api.ourapayment.com', timeout: 30_000, maxRetries: 2 });
```

## Links

* Docs: <https://docs.ourapayment.com/sdks/node/>
* API reference: <https://docs.ourapayment.com/api/>
* Report a security issue: security@ourapayment.com

MIT licensed.
