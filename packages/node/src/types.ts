/** The payment methods a payment can offer. connectIPS, mobile banking and cards are offered on Khalti's page (`khalti`). */
export type PaymentMethod = 'esewa' | 'khalti' | 'fonepay';

export type PaymentStatus =
  | 'created'
  | 'pending'
  | 'processing'
  | 'succeeded'
  | 'failed'
  | 'cancelled'
  | 'expired';

/** A payment as returned by the API. Amounts are integer paisa (100 paisa = NPR 1). */
export interface Payment {
  id: string;
  object: 'payment';
  amount: number;
  currency: 'NPR';
  status: PaymentStatus;
  methods: PaymentMethod[];
  method_used: PaymentMethod | null;
  reference: string | null;
  description: string | null;
  return_url: string | null;
  /** Send the customer here to pay. Only the create response carries the full link. */
  checkout_url: string;
  /** The raw secret is only in the create response; later reads return `cs_***`. */
  client_secret: string;
  expires_at: string;
  created_at: string;
  /** The rail's own reference, on reads of a succeeded payment. */
  provider_ref?: string | null;
  merchant?: { name: string | null; is_trusted: boolean };
}

export interface CreatePaymentParams {
  /** Amount in paisa (positive integer). 1000 = NPR 10.00 */
  amount: number;
  currency?: 'NPR';
  /** At least one. Checkout shows only the ones your account can take right now. */
  methods: PaymentMethod[];
  /** Your order ID (up to 128 characters). Comes back on webhooks and the return URL. */
  reference?: string;
  description?: string;
  metadata?: Record<string, unknown>;
  /** Where the customer lands after paying. Must use https for live payments. */
  return_url?: string;
  /** Lifetime in seconds, 300 to 1800 (the default). */
  expires_in?: number;
}

export interface ListPaymentsParams {
  /** 1 to 100, default 20. */
  limit?: number;
  /** A payment ID: list the payments created before it. */
  starting_after?: string;
}

export interface Page<T> {
  data: T[];
  has_more: boolean;
}

export type RefundStatus = 'pending' | 'succeeded' | 'failed' | 'manual_required';

export interface Refund {
  id: string;
  object: 'refund';
  payment_id: string;
  amount: number;
  currency: 'NPR';
  status: RefundStatus;
  reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateRefundParams {
  /** Amount in paisa, at most what is left to refund on the payment. */
  amount: number;
  reason?: string;
}

export type WebhookEventType = 'payment.succeeded' | 'payment.failed' | 'payment.expired' | 'payment.cancelled';

export interface PaymentEventData {
  payment_id: string;
  status: PaymentStatus;
  amount: number;
  currency: 'NPR';
  method: PaymentMethod | null;
  reference: string | null;
}

export interface WebhookEvent<T = PaymentEventData> {
  id: string;
  type: WebhookEventType | (string & {});
  livemode: boolean;
  account?: string;
  data: T;
  created_at: string;
}

/** The query parameters Oura adds to your return_url. */
export interface ReturnParams {
  payment_id: string;
  status: PaymentStatus;
  amount: string;
  currency: string;
  method?: string;
  reference?: string;
  timestamp: string;
  signature: string;
}
