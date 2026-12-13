import { webhooks, type WebhookEvent } from '@ourapayment/node';

// Re-export the server SDK so Next.js route handlers / server actions can create
// payments without a second import.
export { Oura, OuraError, webhooks, verifyReturn } from '@ourapayment/node';
export type { Payment, CreatePaymentParams, WebhookEvent } from '@ourapayment/node';

const SIGNATURE_HEADER = 'x-oura-signature';

export interface OuraWebhookRouteOptions {
  /** Your webhook signing secret (from the dashboard). */
  secret: string;
  /** Called once per verified event. Throwing returns HTTP 500. */
  onEvent: (event: WebhookEvent) => void | Promise<void>;
  /** Replay tolerance in seconds (default 300). */
  toleranceSeconds?: number;
}

/**
 * Build a Next.js App Router POST handler that verifies the Oura signature
 * against the raw body and dispatches the event.
 *
 * IMPORTANT: this uses node:crypto — the route must run on the Node.js runtime,
 * not Edge. Add `export const runtime = 'nodejs'` to the route file.
 *
 * ```ts
 * // app/api/webhooks/oura/route.ts
 * import { ouraWebhookRoute } from '@ourapayment/nextjs';
 * export const runtime = 'nodejs';
 * export const POST = ouraWebhookRoute({
 *   secret: process.env.OURA_WEBHOOK_SECRET!,
 *   onEvent: async (event) => { ... },
 * });
 * ```
 */
export function ouraWebhookRoute(options: OuraWebhookRouteOptions) {
  const { secret, onEvent, toleranceSeconds = 300 } = options;
  return async function POST(req: Request): Promise<Response> {
    const raw = await req.text(); // raw body, exactly as signed
    const signature = req.headers.get(SIGNATURE_HEADER) ?? '';

    let event: WebhookEvent;
    try {
      event = webhooks.constructEvent(raw, signature, secret, toleranceSeconds);
    } catch {
      return new Response('Invalid signature', { status: 400 });
    }

    await onEvent(event);
    return new Response(null, { status: 200 });
  };
}
