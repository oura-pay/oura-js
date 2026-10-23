import { Component, EventEmitter, Input, Output } from '@angular/core';
import { OuraCheckoutService } from './oura-checkout.service.js';

/**
 * <oura-checkout-button [checkoutUrl]="url"></oura-checkout-button>
 * Redirects the customer to Oura's hosted checkout. Standalone — import it
 * directly, or use OuraCheckoutModule.
 */
@Component({
  selector: 'oura-checkout-button',
  standalone: true,
  template: `<button type="button" (click)="pay()"><ng-content>Pay with Oura</ng-content></button>`,
})
export class OuraCheckoutButtonComponent {
  @Input() checkoutUrl?: string;
  @Input() baseUrl?: string;
  @Input() paymentId?: string;
  @Input() clientSecret?: string;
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
