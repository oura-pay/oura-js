# @ourapayment/angular

Hosted-checkout module for Angular. **No secret key in the browser** — create
the payment server-side with `@ourapayment/node`, pass `checkout_url` to the component.

```bash
npm install @ourapayment/angular
```

## Standalone component

```ts
import { OuraCheckoutButtonComponent } from '@ourapayment/angular';

@Component({
  standalone: true,
  imports: [OuraCheckoutButtonComponent],
  template: `<oura-checkout-button [checkoutUrl]="checkoutUrl">Pay NPR 10</oura-checkout-button>`,
})
export class PayComponent {
  checkoutUrl = '...'; // from your server: payment.checkout_url
}
```

## NgModule

```ts
import { OuraCheckoutModule } from '@ourapayment/angular';

@NgModule({ imports: [OuraCheckoutModule] })
export class AppModule {}
```

## Service (custom UI)

```ts
import { OuraCheckoutService } from '@ourapayment/angular';

constructor(private oura: OuraCheckoutService) {}

pay() {
  this.oura.redirectToCheckout({ checkoutUrl: this.checkoutUrl });
}
```

URLs that aren't `https` (except localhost) are rejected, and an `sk_` key passed
where a client secret belongs throws immediately.
