import { OuraHttpClient, type OuraOptions } from './client.js';
import { Payments } from './resources/payments.js';
import { Refunds } from './resources/refunds.js';
import { verifyReturn } from './returns.js';
import * as webhooks from './webhooks.js';

/** Server-side client. Never use a secret key in a browser. */
export class Oura {
  readonly payments: Payments;
  readonly refunds: Refunds;

  constructor(apiKey: string, options: OuraOptions = {}) {
    const http = new OuraHttpClient(apiKey, options);
    this.payments = new Payments(http);
    this.refunds = new Refunds(http);
  }

  /** Webhook helpers. Need no API key, so they are also exported on their own. */
  static webhooks = webhooks;
  static verifyReturn = verifyReturn;
}

export { webhooks, verifyReturn };
export { OuraError, type OuraErrorCode } from './errors.js';
export type {
  Payment,
  PaymentMethod,
  PaymentStatus,
  CreatePaymentParams,
  ListPaymentsParams,
  Page,
  Refund,
  RefundStatus,
  CreateRefundParams,
  WebhookEvent,
  WebhookEventType,
  PaymentEventData,
  ReturnParams,
} from './types.js';
export type { OuraOptions } from './client.js';
