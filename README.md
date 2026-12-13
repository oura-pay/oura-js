# OuraPayment JavaScript SDKs

Official JavaScript and TypeScript libraries for [OuraPayment](https://ourapayment.com): take eSewa, Khalti
and Fonepay payments in Nepal with one integration. Contributions are welcome: open an issue or a pull request.

> **Security is the top priority of this project.** Every Oura SDK is
> held to the same "no-compromise" bar. Read [SECURITY.md](./SECURITY.md) before
> changing any of them.

## The shared contract

Every SDK — regardless of language — wraps the same Oura REST API and behaves
identically. If you learn one, you know them all.

### Base URL & auth

- Base URL: `https://api.ourapayment.com` (override per-client; dev is `http://localhost:8080`).
- Server SDKs authenticate with a **secret key**: `Authorization: Bearer sk_live_…` / `sk_test_…`.
- Browser SDKs **never** hold a secret key. They only receive a `paymentId` +
  opaque `clientSecret` (or a ready `checkout_url`) and redirect to Oura's
  hosted checkout.

### Server endpoints wrapped

| Method | Endpoint | SDK call |
| --- | --- | --- |
| `POST` | `/v1/payments` (requires `Idempotency-Key`) | `payments.create(...)` |
| `GET` | `/v1/payments/:id` | `payments.retrieve(id)` |
| `GET` | `/v1/payments?limit=&starting_after=` | `payments.list(...)` |
| `POST` | `/v1/payments/:id/cancel` | `payments.cancel(id)` |
| `POST` | `/v1/payments/:id/refunds` (requires `Idempotency-Key`) | `refunds.create(paymentId, ...)` |
| `GET` | `/v1/payments/:id/refunds` | `refunds.list(paymentId)` |

`payments.create` takes amounts in **paisa** (integer), `currency: "NPR"`, `methods` from
`esewa | khalti | fonepay` (connectIPS, mobile banking and cards come through `khalti`), and optional
`reference`, `description`, `metadata`, `return_url` and `expires_in` (300–1800 seconds). The SDK
generates a random `Idempotency-Key` for create calls if you don't pass one. Only reads and calls with an
`Idempotency-Key` are retried.

### Error model

Non-2xx responses return `{ "error": { "code", "message", "details"? } }`.
Every SDK raises a typed `OuraError` exposing `code`, `message`, and HTTP
`status`. Codes: `VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`,
`CONFLICT`, `IDEMPOTENCY_CONFLICT`, `RATE_LIMITED`, `PROVIDER_ERROR`, `INVALID_KEY`, `INTERNAL`. The
`x-request-id` response header is exposed as the error's request id.

### Webhooks

Oura signs every webhook with header:

```
X-Oura-Signature: t=<unix_seconds>,v1=<hex hmac_sha256>[,v1=<hex>…]
```

The signed message is `"{t}.{rawBody}"`, keyed by your `webhook_secret`
(shown once when you set the webhook URL). While a signing secret is being rotated the header carries
one `v1` per secret; a match on any of them is valid. Event types: `payment.succeeded`, `payment.failed`,
`payment.expired`, `payment.cancelled`. Every SDK provides:

```
webhooks.verify(rawBody, signatureHeader, secret, tolerance=300) -> bool
webhooks.constructEvent(rawBody, signatureHeader, secret) -> Event   # throws on failure
```

Verification **always** uses a constant-time comparison and rejects timestamps
outside the tolerance window (replay protection). **Always verify against the
raw request body** — parsing then re-serializing JSON breaks the signature.

### Return URL

When the customer comes back, Oura adds `payment_id`, `status`, `amount`, `currency`, `method`,
`reference`, `timestamp` and `signature` to your `return_url`. The signature is the hex HMAC-SHA256 of
`payment_id|status|amount|currency|method|reference|timestamp` (empty string for a missing `method` or
`reference`), keyed by the same webhook secret, valid for 600 seconds. Every SDK provides
`verifyReturn(params, secret, tolerance=600) -> bool`. Find the order by `payment_id` or `reference`,
never by a parameter you added to the URL yourself.

## Packages

| Platform | Location | Package |
| --- | --- | --- |
| TypeScript / JS core **and** Node.js backend | [`packages/node`](./packages/node) | `@ourapayment/node` |
| React | [`packages/react`](./packages/react) | `@ourapayment/react` |
| Next.js | [`packages/nextjs`](./packages/nextjs) | `@ourapayment/nextjs` |
| Vue | [`packages/vue`](./packages/vue) | `@ourapayment/vue` |
| Angular | [`packages/angular`](./packages/angular) | `@ourapayment/angular` |
| Python | [oura-pay/oura-python](https://github.com/oura-pay/oura-python) | `ourapayment` (PyPI) |
| PHP | [oura-pay/oura-php](https://github.com/oura-pay/oura-php) | `ourapayment/ourapayment-php` (Packagist) |
| Java | [oura-pay/oura-java](https://github.com/oura-pay/oura-java) | `com.ourapayment:ourapayment-java` (Maven Central) |
| Go | [oura-pay/oura-go](https://github.com/oura-pay/oura-go) | `github.com/oura-pay/oura-go` |
| Ruby | [oura-pay/oura-ruby](https://github.com/oura-pay/oura-ruby) | `ourapayment` (RubyGems) |
| .NET (C#) | [oura-pay/oura-dotnet](https://github.com/oura-pay/oura-dotnet) | `OuraPayment` (NuGet) |

> Note: the JS "core SDK" and the "Node.js backend SDK" are the same runtime for
> a server library, so they ship as one package (`@ourapayment/node`). Browser usage goes
> through the framework packages, which never touch a secret key.

## Development

This repo is an npm workspace. From the root:

```bash
npm install
npm run build
npm test
```

The Angular package is built with ng-packagr; publish it from `packages/angular/dist`.

MIT licensed. Report a security issue to security@ourapayment.com (see [SECURITY.md](./SECURITY.md)).
