import type { OuraHttpClient } from '../client.js';
import type {
  CreatePaymentParams,
  ListPaymentsParams,
  Page,
  Payment,
} from '../types.js';

export class Payments {
  constructor(private readonly http: OuraHttpClient) {}

  /**
   * Create a payment. The API requires an Idempotency-Key; if you don't supply
   * one a cryptographically-random UUID is generated so retries are safe.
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

  list(params: ListPaymentsParams = {}): Promise<Page<Payment>> {
    return this.http.request<Page<Payment>>({
      method: 'GET',
      path: '/v1/payments',
      query: { limit: params.limit, starting_after: params.starting_after },
    });
  }

  cancel(id: string): Promise<{ cancelled: boolean }> {
    return this.http.request<{ cancelled: boolean }>({
      method: 'POST',
      path: `/v1/payments/${encodeURIComponent(id)}/cancel`,
    });
  }
}
