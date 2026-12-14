# @ourapayment/vue

Hosted-checkout components for Vue 3. **No secret key in the browser** — create
the payment server-side with `@ourapayment/node`, pass `checkout_url` to the component.

```bash
npm install @ourapayment/vue
```

```vue
<script setup lang="ts">
import { OuraCheckoutButton } from '@ourapayment/vue';
defineProps<{ checkoutUrl: string }>();
</script>

<template>
  <OuraCheckoutButton :checkout-url="checkoutUrl" @error="onError">
    Pay NPR 10
  </OuraCheckoutButton>
</template>
```

Or from a `paymentId` + `clientSecret`:

```vue
<OuraCheckoutButton
  base-url="https://checkout.ourapayment.com"
  :payment-id="paymentId"
  :client-secret="clientSecret"
/>
```

Custom UI with the composable:

```ts
import { useOuraCheckout } from '@ourapayment/vue';
const goToCheckout = useOuraCheckout({ checkoutUrl });
```

The helpers reject non-`https` URLs (except localhost) and refuse an `sk_` key.
