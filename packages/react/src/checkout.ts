// Framework-agnostic hosted-checkout helpers shared by the browser SDKs.
// SECURITY: this code runs in the browser and must NEVER receive a secret key.
// It only handles a checkout_url (or a paymentId + opaque clientSecret).

export interface CheckoutTarget {
  /** Ready-to-use checkout_url returned by payments.create on your server. */
  checkoutUrl?: string;
  /** Hosted checkout origin, e.g. https://checkout.ourapayment.com. Used with paymentId. */
  baseUrl?: string;
  paymentId?: string;
  /** Opaque per-payment secret. Never a sk_ key. */
  clientSecret?: string;
}

/** Build the hosted-checkout URL from either a ready URL or paymentId+secret. */
export function buildCheckoutUrl(target: CheckoutTarget): string {
  if (target.checkoutUrl) {
    assertHttps(target.checkoutUrl);
    return target.checkoutUrl;
  }
  if (!target.baseUrl || !target.paymentId) {
    throw new Error('Oura checkout requires `checkoutUrl`, or `baseUrl` + `paymentId`.');
  }
  if (/^sk_(test|live)_/.test(target.clientSecret ?? '')) {
    throw new Error('Refusing to build a checkout URL with a secret key. Use the client secret.');
  }
  const url = new URL(target.baseUrl);
  url.searchParams.set('paymentId', target.paymentId);
  if (target.clientSecret) url.searchParams.set('clientSecret', target.clientSecret);
  assertHttps(url.toString());
  return url.toString();
}

/** Navigate the browser to Oura's hosted checkout. */
export function redirectToCheckout(target: CheckoutTarget): void {
  window.location.assign(buildCheckoutUrl(target));
}

function assertHttps(u: string): void {
  const parsed = new URL(u);
  const isLocal = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  if (parsed.protocol !== 'https:' && !isLocal) {
    throw new Error('Oura checkout URL must use https.');
  }
}
