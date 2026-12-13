import type { OuraHttpClient } from '../client.js';
import type { CreateRefundParams, Refund } from '../types.js';

export class Refunds {
  constructor(private readonly http: OuraHttpClient) {}

  /**
   * Refund part or all of a succeeded payment. An Idempotency-Key is required; if you don't pass
   * one, a random one is generated so automatic retries never refund twice.
   */
  create(paymentId: string, params: CreateRefundParams, opts: { idempotencyKey?: string } = {}): Promise<Refund> {
    return this.http.request<Refund>({
      method: 'POST',
      path: `/v1/payments/${encodeURIComponent(paymentId)}/refunds`,
      body: params,
      idempotencyKey: opts.idempotencyKey ?? this.http.newIdempotencyKey(),
    });
  }

  list(paymentId: string): Promise<{ data: Refund[] }> {
    return this.http.request<{ data: Refund[] }>({
      method: 'GET',
      path: `/v1/payments/${encodeURIComponent(paymentId)}/refunds`,
    });
  }
}
