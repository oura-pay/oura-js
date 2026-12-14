import { createHmac } from 'node:crypto';
import { constantTimeEqualHex } from './webhooks.js';

const DEFAULT_TOLERANCE_SECONDS = 600;
const FIELDS = ['payment_id', 'status', 'amount', 'currency', 'method', 'reference', 'timestamp'] as const;

type Params = URLSearchParams | Record<string, string | string[] | undefined>;

function get(params: Params, key: string): string | undefined {
  if (params instanceof URLSearchParams) return params.get(key) ?? undefined;
  const v = params[key];
  return typeof v === 'string' ? v : undefined; // a repeated parameter is never valid
}

/**
 * Check the signed query parameters Oura adds to your return_url. Sign with your webhook secret.
 * Only trust `status` when this returns true, and still treat the webhook as the final word.
 */
export function verifyReturn(params: Params, secret: string, toleranceSeconds: number = DEFAULT_TOLERANCE_SECONDS): boolean {
  if (!secret) return false;
  const signature = get(params, 'signature');
  const timestamp = Number(get(params, 'timestamp'));
  if (!signature || !Number.isInteger(timestamp) || timestamp <= 0) return false;
  if (Math.abs(Math.floor(Date.now() / 1000) - timestamp) > toleranceSeconds) return false;
  for (const k of FIELDS) {
    const v = params instanceof URLSearchParams ? params.getAll(k) : params[k];
    if (Array.isArray(v) && v.length > 1) return false;
  }
  const canonical = FIELDS.map((k) => get(params, k) ?? '').join('|');
  const expected = createHmac('sha256', secret).update(canonical).digest('hex');
  return constantTimeEqualHex(signature, expected);
}
