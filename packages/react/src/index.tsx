import * as React from 'react';
import { buildCheckoutUrl, redirectToCheckout, type CheckoutTarget } from './checkout.js';

export { buildCheckoutUrl, redirectToCheckout, type CheckoutTarget };

export interface OuraCheckoutButtonProps
  extends CheckoutTarget,
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick' | 'onError'> {
  children?: React.ReactNode;
  /** Called with the error if the redirect target is invalid. */
  onError?: (error: Error) => void;
}

/**
 * Renders a button that redirects the customer to Oura's hosted checkout.
 * Pass the `checkoutUrl` you got from `payments.create` on your server.
 */
export function OuraCheckoutButton({
  checkoutUrl,
  baseUrl,
  paymentId,
  clientSecret,
  children,
  onError,
  ...buttonProps
}: OuraCheckoutButtonProps): React.JSX.Element {
  const handleClick = () => {
    try {
      redirectToCheckout({ checkoutUrl, baseUrl, paymentId, clientSecret });
    } catch (e) {
      onError?.(e as Error);
    }
  };
  return (
    <button type="button" {...buttonProps} onClick={handleClick}>
      {children ?? 'Pay with Oura'}
    </button>
  );
}

/** Hook returning a memoized redirect function for custom UI. */
export function useOuraCheckout(target: CheckoutTarget): () => void {
  return React.useCallback(() => redirectToCheckout(target), [
    target.checkoutUrl,
    target.baseUrl,
    target.paymentId,
    target.clientSecret,
  ]);
}
