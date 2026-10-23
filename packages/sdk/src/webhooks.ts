import { createHmac, timingSafeEqual } from 'node:crypto';
import { OuraError } from './errors.js';
import type { WebhookEvent } from './types.js';

const DEFAULT_TOLERANCE_SECONDS = 300;

function parseSignatureHeader(header: string): { t: number; v1: string } | null {
  const parts: Record<string, string> = {};
  for (const segment of header.split(',')) {
    const [k, v] = segment.split('=');
    if (k && v) parts[k.trim()] = v.trim();
  }
  const t = parseInt(parts.t ?? '', 10);
  const v1 = parts.v1 ?? '';
  if (!t || !v1) return null;
  return { t, v1 };
}

function expectedSignature(payload: string, secret: string, timestamp: number): string {
  return createHmac('sha256', secret).update(`${timestamp}.${payload}`).digest('hex');
}

function constantTimeEqualHex(a: string, b: string): boolean {
  try {
    const ba = Buffer.from(a, 'hex');
    const bb = Buffer.from(b, 'hex');
    return ba.length === bb.length && timingSafeEqual(ba, bb);
  } catch {
    return false;
  }
}

/**
 * Returns true only if the signature is valid AND the timestamp is within the
 * tolerance window. Uses a constant-time comparison. Fails closed.
 *
 * `payload` MUST be the exact raw request body bytes/string. Do not parse and
 * re-serialize before calling this.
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

  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - parsed.t) > toleranceSeconds) return false;

  const expected = expectedSignature(payload, secret, parsed.t);
  return constantTimeEqualHex(parsed.v1, expected);
}

/**
 * Verify and parse a webhook in one step. Throws OuraError (code
 * `INVALID_SIGNATURE`) if verification fails, so a thrown error always means
 * "do not trust this event".
 */
export function constructEvent<T = Record<string, unknown>>(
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
