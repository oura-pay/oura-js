# @ourapayment/nextjs

Server-side Oura helpers for Next.js: create payments in route handlers / server
actions, and verify webhooks with a one-line route handler. Built on `@ourapayment/node`.

```bash
npm install @ourapayment/nextjs
```

## Create a payment (server action)

```ts
'use server';
import { Oura } from '@ourapayment/nextjs';

const oura = new Oura(process.env.OURA_SECRET_KEY!);

export async function startCheckout() {
  const payment = await oura.payments.create({
    amount: 1000,
    methods: ['esewa', 'khalti'],
    return_url: 'https://shop.example.com/return',
  });
  return payment.checkout_url; // pass to <OuraCheckoutButton> (@ourapayment/react)
}
```

## Webhook route

```ts
// app/api/webhooks/oura/route.ts
import { ouraWebhookRoute } from '@ourapayment/nextjs';

export const runtime = 'nodejs'; // signature verification needs node:crypto

export const POST = ouraWebhookRoute({
  secret: process.env.OURA_WEBHOOK_SECRET!,
  onEvent: async (event) => {
    if (event.type === 'payment.succeeded') {
      // fulfil order — event.data.payment_id
    }
  },
});
```

The handler reads the **raw** request body (so the signature stays valid),
verifies it in constant time with replay protection, and returns `400` on any
bad signature — your `onEvent` only runs for trusted events.

For the client redirect button, use [`@ourapayment/react`](../react).
