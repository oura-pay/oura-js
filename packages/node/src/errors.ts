export type OuraErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'IDEMPOTENCY_CONFLICT'
  | 'RATE_LIMITED'
  | 'PROVIDER_ERROR'
  | 'INVALID_KEY'
  | 'INTERNAL'
  | 'CONNECTION_ERROR'
  | 'INVALID_SIGNATURE';

/** Raised for every non-2xx API response and transport failure. */
export class OuraError extends Error {
  readonly code: OuraErrorCode | string;
  /** HTTP status, or 0 for connection/transport errors. */
  readonly status: number;
  readonly details?: unknown;
  readonly requestId?: string;

  constructor(
    code: string,
    message: string,
    status: number,
    details?: unknown,
    requestId?: string,
  ) {
    super(message);
    this.name = 'OuraError';
    this.code = code;
    this.status = status;
    this.details = details;
    this.requestId = requestId;
  }
}
