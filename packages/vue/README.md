# @oura/vue

Hosted-checkout components for Vue 3. **No secret key in the browser** — create
the payment server-side with `@oura/sdk`, pass `checkout_url` to the component.

```bash
npm install @oura/vue
```

```vue
<script setup lang="ts">
import { OuraCheckoutButton } from '@oura/vue';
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
  base-url="https://checkout.oura.com"
  :payment-id="paymentId"
  :client-secret="clientSecret"
/>
```

Custom UI with the composable:

```ts
import { useOuraCheckout } from '@oura/vue';
const goToCheckout = useOuraCheckout({ checkoutUrl });
```

The helpers reject non-`https` URLs (except localhost) and refuse an `sk_` key.
