export type PaymentMethod = 'esewa' | 'khalti' | 'ime' | 'connectips' | 'fonepay';

export type PaymentStatus =
  | 'created'
  | 'pending'
  | 'processing'
  | 'succeeded'
  | 'failed'
  | 'cancelled'
  | 'expired';

/** A payment object as returned by the Oura API. Amounts are integer paisa. */
export interface Payment {
  id: string;
  object: 'payment';
  amount: number;
  currency: 'NPR';
  status: PaymentStatus;
  methods: PaymentMethod[];
  method_used: string | null;
  reference: string | null;
  description: string | null;
  return_url: string | null;
  checkout_url: string;
  /** Raw secret is only present on the create response; later reads return `cs_***`. */
  client_secret: string;
  expires_at: string;
  created_at: string;
}

export interface CreatePaymentParams {
  /** Amount in paisa (integer, positive). 1000 = NPR 10.00 */
  amount: number;
  currency?: 'NPR';
  methods: PaymentMethod[];
  reference?: string;
  description?: string;
  metadata?: Record<string, unknown>;
  return_url?: string;
}

export interface ListPaymentsParams {
  limit?: number;
  starting_after?: string;
}

export interface Page<T> {
  data: T[];
  has_more: boolean;
}

export interface Balance {
  available: number;
  pending: number;
  currency: 'NPR';
}

export interface WebhookEvent<T = Record<string, unknown>> {
  id: string;
  type: 'payment.succeeded' | 'payment.failed' | 'payment.expired' | string;
  data: T;
  created_at: string;
}
