import { NgModule } from '@angular/core';
import { OuraCheckoutButtonComponent } from './oura-checkout-button.component.js';

/**
 * Convenience module for NgModule-based apps. Standalone-component apps can
 * import OuraCheckoutButtonComponent directly instead.
 */
@NgModule({
  imports: [OuraCheckoutButtonComponent],
  exports: [OuraCheckoutButtonComponent],
})
export class OuraCheckoutModule {}
