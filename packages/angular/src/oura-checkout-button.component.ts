import { Component, EventEmitter, Input, Output } from '@angular/core';
import { OuraCheckoutService } from './oura-checkout.service';

/**
 * <oura-checkout-button [checkoutUrl]="url" label="Pay now"></oura-checkout-button>
 * Redirects the customer to Oura's hosted checkout. Standalone — import it
 * directly, or use OuraCheckoutModule.
 */
@Component({
  selector: 'oura-checkout-button',
  standalone: true,
  template: `<button type="button" (click)="pay()">{{ label }}</button>`,
})
export class OuraCheckoutButtonComponent {
  @Input() checkoutUrl?: string;
  @Input() baseUrl?: string;
  @Input() paymentId?: string;
  @Input() clientSecret?: string;
  @Input() label = 'Pay with Oura';
  @Output() error = new EventEmitter<Error>();

  constructor(private readonly checkout: OuraCheckoutService) {}

  pay(): void {
    try {
      this.checkout.redirectToCheckout({
        checkoutUrl: this.checkoutUrl,
        baseUrl: this.baseUrl,
        paymentId: this.paymentId,
        clientSecret: this.clientSecret,
      });
    } catch (e) {
      this.error.emit(e as Error);
    }
  }
}
