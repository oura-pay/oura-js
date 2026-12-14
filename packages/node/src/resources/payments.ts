import type { OuraHttpClient } from '../client.js';
import type { CreatePaymentParams, ListPaymentsParams, Page, Payment } from '../types.js';

export class Payments {
  constructor(private readonly http: OuraHttpClient) {}

  /**
   * Create a payment, then send the customer to its `checkout_url`. An Idempotency-Key is
   * required; if you don't pass one (e.g. your order ID), a random one is generated so automatic
   * retries never create two payments.
   */
  create(params: CreatePaymentParams, opts: { idempotencyKey?: string } = {}): Promise<Payment> {
    return this.http.request<Payment>({
      method: 'POST',
      path: '/v1/payments',
      body: params,
      idempotencyKey: opts.idempotencyKey ?? this.http.newIdempotencyKey(),
    });
  }

  retrieve(id: string): Promise<Payment> {
    return this.http.request<Payment>({ method: 'GET', path: `/v1/payments/${encodeURIComponent(id)}` });
  }

  /** One page. Pass the last ID as `starting_after` to get the next page. */
  list(params: ListPaymentsParams = {}): Promise<Page<Payment>> {
    return this.http.request<Page<Payment>>({
      method: 'GET',
      path: '/v1/payments',
      query: { limit: params.limit, starting_after: params.starting_after },
    });
  }

  /** Cancel a payment that is not paid yet (status `created` or `pending`). */
  cancel(id: string): Promise<{ cancelled: boolean }> {
    return this.http.request<{ cancelled: boolean }>({
      method: 'POST',
      path: `/v1/payments/${encodeURIComponent(id)}/cancel`,
    });
  }
}
