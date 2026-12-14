# @ourapayment/react

Hosted-checkout components for React. **No secret key ever touches the browser** —
create the payment on your server with `@ourapayment/node`, pass the resulting
`checkout_url` to the component, and it redirects the customer to Oura.

```bash
npm install @ourapayment/react
```

```tsx
import { OuraCheckoutButton } from '@ourapayment/react';

// `checkoutUrl` comes from your server: payment.checkout_url
function Pay({ checkoutUrl }: { checkoutUrl: string }) {
  return (
    <OuraCheckoutButton checkoutUrl={checkoutUrl} className="btn">
      Pay NPR 10
    </OuraCheckoutButton>
  );
}
```

Or build the URL yourself from a `paymentId` + `clientSecret`:

```tsx
<OuraCheckoutButton
  baseUrl="https://checkout.ourapayment.com"
  paymentId={paymentId}
  clientSecret={clientSecret}
/>
```

Custom UI? Use the hook:

```tsx
const goToCheckout = useOuraCheckout({ checkoutUrl });
return <a onClick={goToCheckout}>Continue to payment →</a>;
```

The helpers refuse any URL that isn't `https` (except localhost) and throw if you
accidentally pass an `sk_` key instead of the client secret.
