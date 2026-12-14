import { randomUUID } from 'node:crypto';
import { OuraError } from './errors.js';

export interface OuraOptions {
  /** API base URL. Defaults to https://api.ourapayment.com */
  baseUrl?: string;
  /** Per-request timeout in milliseconds. Defaults to 30000. */
  timeout?: number;
  /** Max automatic retries for idempotent/transient failures. Defaults to 2. */
  maxRetries?: number;
}

const DEFAULT_BASE_URL = 'https://api.ourapayment.com';
const VERSION = '0.1.0';

export interface RequestOptions {
  method: 'GET' | 'POST';
  path: string;
  query?: Record<string, string | number | undefined>;
  body?: unknown;
  /** Idempotency-Key header value (create payment, create refund). */
  idempotencyKey?: string;
}

/** Low-level HTTP client. Resources are built on top of this. */
export class OuraHttpClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly timeout: number;
  private readonly maxRetries: number;

  constructor(apiKey: string, options: OuraOptions = {}) {
    if (!apiKey || typeof apiKey !== 'string') {
      throw new OuraError('VALIDATION_ERROR', 'An API key (sk_test_… or sk_live_…) is required', 0);
    }
    this.apiKey = apiKey;
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/$/, '');
    if (!/^https:\/\//i.test(this.baseUrl) && !/^https?:\/\/(localhost|127\.0\.0\.1)/i.test(this.baseUrl)) {
      throw new OuraError('VALIDATION_ERROR', 'baseUrl must use https (localhost may use http)', 0);
    }
    this.timeout = options.timeout ?? 30_000;
    this.maxRetries = options.maxRetries ?? 2;
  }

  newIdempotencyKey(): string {
    return randomUUID();
  }

  async request<T>(opts: RequestOptions): Promise<T> {
    const url = new URL(this.baseUrl + opts.path);
    for (const [k, v] of Object.entries(opts.query ?? {})) {
      if (v !== undefined) url.searchParams.set(k, String(v));
    }

    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.apiKey}`,
      Accept: 'application/json',
      'User-Agent': `ourapayment-node/${VERSION}`,
    };
    if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
    if (opts.idempotencyKey) headers['Idempotency-Key'] = opts.idempotencyKey;

    // Retrying is safe only when the server can tell a retry from a new request.
    const retryable = opts.method === 'GET' || Boolean(opts.idempotencyKey);
    let lastErr: OuraError | undefined;
    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeout);
      try {
        const res = await fetch(url, {
          method: opts.method,
          headers,
          body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
          signal: controller.signal,
        });

        const text = await res.text();
        const parsed = text ? safeJson(text) : undefined;

        if (res.ok) return parsed as T;

        const err = toOuraError(res.status, parsed, res.headers.get('x-request-id') ?? undefined);
        // Retry only safe, transient server-side conditions.
        if (retryable && (res.status === 429 || res.status >= 500) && attempt < this.maxRetries) {
          lastErr = err;
          await sleep(backoffMs(attempt));
          continue;
        }
        throw err;
      } catch (e) {
        if (e instanceof OuraError) throw e;
        lastErr = new OuraError('CONNECTION_ERROR', (e as Error).message ?? 'Network error', 0);
        if (retryable && attempt < this.maxRetries) {
          await sleep(backoffMs(attempt));
          continue;
        }
        throw lastErr;
      } finally {
        clearTimeout(timer);
      }
    }
    throw lastErr ?? new OuraError('CONNECTION_ERROR', 'Request failed', 0);
  }
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return { error: { code: 'INTERNAL', message: text.slice(0, 500) } };
  }
}

function toOuraError(status: number, body: unknown, requestId?: string): OuraError {
  const e = (body as { error?: { code?: string; message?: string; details?: unknown } })?.error;
  return new OuraError(
    e?.code ?? 'INTERNAL',
    e?.message ?? `HTTP ${status}`,
    status,
    e?.details,
    requestId,
  );
}

function backoffMs(attempt: number): number {
  return Math.min(1000 * 2 ** attempt, 4000) + Math.floor(Math.random() * 250);
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}
