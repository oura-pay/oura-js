# Oura JavaScript SDKs

Official client libraries for the Oura unified payment gateway.

> **Security is the top priority of this project.** Every Oura SDK is
> held to the same "no-compromise" bar. Read [SECURITY.md](./SECURITY.md) before
> changing any of them.

## The shared contract

Every SDK — regardless of language — wraps the same Oura REST API and behaves
identically. If you learn one, you know them all.

### Base URL & auth

- Base URL: `https://api.oura.com` (override per-client; dev is `http://localhost:8080`).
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
| `GET` | `/v1/merchants/me/balance` | `balance.retrieve()` |

`payments.create` takes amounts in **paisa** (integer), `currency: "NPR"`, and
`methods` from `esewa | khalti | ime | connectips | fonepay`. The SDK
auto-generates a strong `Idempotency-Key` (UUIDv4) if you don't pass one.

### Error model

Non-2xx responses return `{ "error": { "code", "message", "details"? } }`.
Every SDK raises a typed `OuraError` exposing `code`, `message`, and HTTP
`status`. Codes: `VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`,
`CONFLICT`, `IDEMPOTENCY_CONFLICT`, `RATE_LIMITED`, `PROVIDER_ERROR`, `INTERNAL`.

### Webhooks

Oura signs every webhook with header:

```
X-Oura-Signature: t=<unix_seconds>,v1=<hex hmac_sha256>
```

The signed message is `"{t}.{rawBody}"`, keyed by your `webhook_secret`
(shown once when you set the webhook URL). Every SDK provides:

```
webhooks.verify(rawBody, signatureHeader, secret, tolerance=300) -> bool
webhooks.constructEvent(rawBody, signatureHeader, secret) -> Event   # throws on failure
```

Verification **always** uses a constant-time comparison and rejects timestamps
outside the tolerance window (replay protection). **Always verify against the
raw request body** — parsing then re-serializing JSON breaks the signature.

## Packages

| Platform | Location | Package |
| --- | --- | --- |
| TypeScript / JS core **and** Node.js backend | [`packages/sdk`](./packages/sdk) | `@oura/sdk` |
| React | [`packages/react`](./packages/react) | `@oura/react` |
| Next.js | [`packages/nextjs`](./packages/nextjs) | `@oura/nextjs` |
| Vue | [`packages/vue`](./packages/vue) | `@oura/vue` |
| Angular | [`packages/angular`](./packages/angular) | `@oura/angular` |
| Python | [oura-pay/oura-python](https://github.com/oura-pay/oura-python) | `oura` |
| PHP | [oura-pay/oura-php](https://github.com/oura-pay/oura-php) | `oura/oura` |
| Java | [oura-pay/oura-java](https://github.com/oura-pay/oura-java) | `money.oura:oura-java` |
| Go | [oura-pay/oura-go](https://github.com/oura-pay/oura-go) | `github.com/oura-pay/oura-go` |
| Ruby | [oura-pay/oura-ruby](https://github.com/oura-pay/oura-ruby) | `oura` |
| .NET (C#) | [oura-pay/oura-dotnet](https://github.com/oura-pay/oura-dotnet) | `Oura` |

> Note: the JS "core SDK" and the "Node.js backend SDK" are the same runtime for
> a server library, so they ship as one package (`@oura/sdk`). Browser usage goes
> through the framework packages, which never touch a secret key.

## Development

This repo is an npm workspace. From the root:

```bash
npm install
npm run build
npm test
```
