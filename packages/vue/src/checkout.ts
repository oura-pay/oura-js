// Framework-agnostic hosted-checkout helpers.
// SECURITY: runs in the browser — must NEVER receive a secret key. Only a
// checkout_url, or a paymentId + opaque clientSecret.

export interface CheckoutTarget {
  checkoutUrl?: string;
  baseUrl?: string;
  paymentId?: string;
  clientSecret?: string;
}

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
