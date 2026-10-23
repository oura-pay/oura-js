import { OuraHttpClient, type OuraOptions } from './client.js';
import { Payments } from './resources/payments.js';
import type { Balance } from './types.js';
import * as webhooks from './webhooks.js';

export class Oura {
  private readonly http: OuraHttpClient;
  readonly payments: Payments;

  constructor(apiKey: string, options: OuraOptions = {}) {
    this.http = new OuraHttpClient(apiKey, options);
    this.payments = new Payments(this.http);
  }

  /** Current merchant balance for the key's mode (test/live). */
  balance(): Promise<Balance> {
    return this.http.request<Balance>({ method: 'GET', path: '/v1/merchants/me/balance' });
  }

  /**
   * Webhook helpers. Stateless — also exported directly as `webhooks` for use
   * without an API key (e.g. a webhook-only worker).
   */
  static webhooks = webhooks;
}

export { webhooks };
export { OuraError, type OuraErrorCode } from './errors.js';
export type {
  Payment,
  PaymentMethod,
  PaymentStatus,
  CreatePaymentParams,
  ListPaymentsParams,
  Page,
  Balance,
  WebhookEvent,
} from './types.js';
export type { OuraOptions } from './client.js';
