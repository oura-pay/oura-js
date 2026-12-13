import { createHmac, timingSafeEqual } from 'node:crypto';
import { OuraError } from './errors.js';
import type { WebhookEvent } from './types.js';

const DEFAULT_TOLERANCE_SECONDS = 300;

/** `t=<unix>,v1=<hex>[,v1=<hex>…]`: one v1 per signing secret while a secret is being rotated. */
function parseSignatureHeader(header: string): { t: number; v1: string[] } | null {
  let t = 0;
  const v1: string[] = [];
  for (const segment of header.split(',')) {
    const i = segment.indexOf('=');
    if (i < 0) continue;
    const k = segment.slice(0, i).trim();
    const v = segment.slice(i + 1).trim();
    if (k === 't') t = parseInt(v, 10);
    else if (k === 'v1' && v) v1.push(v);
  }
  if (!t || v1.length === 0) return null;
  return { t, v1 };
}

export function constantTimeEqualHex(a: string, b: string): boolean {
  try {
    const ba = Buffer.from(a, 'hex');
    const bb = Buffer.from(b, 'hex');
    return ba.length > 0 && ba.length === bb.length && timingSafeEqual(ba, bb);
  } catch {
    return false;
  }
}

/**
 * True only if a `v1` signature matches and the timestamp is within the tolerance.
 * `payload` must be the exact raw request body: do not parse and re-serialize it first.
 */
export function verify(
  payload: string,
  signatureHeader: string,
  secret: string,
  toleranceSeconds: number = DEFAULT_TOLERANCE_SECONDS,
): boolean {
  if (!payload || !signatureHeader || !secret) return false;
  const parsed = parseSignatureHeader(signatureHeader);
  if (!parsed) return false;
  if (Math.abs(Math.floor(Date.now() / 1000) - parsed.t) > toleranceSeconds) return false;
  const expected = createHmac('sha256', secret).update(`${parsed.t}.${payload}`).digest('hex');
  return parsed.v1.some((sig) => constantTimeEqualHex(sig, expected));
}

/** Verify and parse in one step. Throws OuraError `INVALID_SIGNATURE` when the event can't be trusted. */
export function constructEvent<T = WebhookEvent['data']>(
  payload: string,
  signatureHeader: string,
  secret: string,
  toleranceSeconds: number = DEFAULT_TOLERANCE_SECONDS,
): WebhookEvent<T> {
  if (!verify(payload, signatureHeader, secret, toleranceSeconds)) {
    throw new OuraError('INVALID_SIGNATURE', 'Webhook signature verification failed', 400);
  }
  return JSON.parse(payload) as WebhookEvent<T>;
}

export const webhooks = { verify, constructEvent };
