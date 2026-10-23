import { Injectable } from '@angular/core';
import { buildCheckoutUrl, type CheckoutTarget } from './checkout.js';

/** Injectable wrapper around the hosted-checkout redirect. */
@Injectable({ providedIn: 'root' })
export class OuraCheckoutService {
  buildUrl(target: CheckoutTarget): string {
    return buildCheckoutUrl(target);
  }

  redirectToCheckout(target: CheckoutTarget): void {
    window.location.assign(buildCheckoutUrl(target));
  }
}
