export type ServiceErrorCode =
  | 'invalid_credentials'
  | 'unauthorized'
  | 'not_found'
  | 'invalid_input'
  | 'not_implemented'
  | 'unknown';

export class ServiceError extends Error {
  readonly code: ServiceErrorCode;

  constructor(code: ServiceErrorCode, message: string = code) {
    super(message);
    this.name = 'ServiceError';
    this.code = code;
  }
}
