import { defineComponent, h, type PropType } from 'vue';
import { buildCheckoutUrl, redirectToCheckout, type CheckoutTarget } from './checkout.js';

export { buildCheckoutUrl, redirectToCheckout, type CheckoutTarget };

/**
 * <OuraCheckoutButton :checkout-url="url" /> — redirects the customer to Oura's
 * hosted checkout. Emits `error` if the target is invalid.
 */
export const OuraCheckoutButton = defineComponent({
  name: 'OuraCheckoutButton',
  props: {
    checkoutUrl: { type: String, default: undefined },
    baseUrl: { type: String, default: undefined },
    paymentId: { type: String, default: undefined },
    clientSecret: { type: String, default: undefined },
    label: { type: String as PropType<string>, default: 'Pay with Oura' },
  },
  emits: {
    error: (_e: Error) => true,
  },
  setup(props, { emit, slots }) {
    const onClick = () => {
      try {
        redirectToCheckout({
          checkoutUrl: props.checkoutUrl,
          baseUrl: props.baseUrl,
          paymentId: props.paymentId,
          clientSecret: props.clientSecret,
        });
      } catch (e) {
        emit('error', e as Error);
      }
    };
    return () => h('button', { type: 'button', onClick }, slots.default ? slots.default() : props.label);
  },
});

/** Composable returning a redirect function for custom UI. */
export function useOuraCheckout(target: CheckoutTarget): () => void {
  return () => redirectToCheckout(target);
}
