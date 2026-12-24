/** Sunucu cevap verdi ama cevap başarılı değil. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Sunucuya hiç ulaşılamadı veya cevap zamanında gelmedi. */
export class ConnectionError extends Error {
  constructor() {
    super('Sunucuya ulaşılamadı.');
    this.name = 'ConnectionError';
  }
}

export function isJobClosedError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 410;
}
