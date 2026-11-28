export class UpstreamApiError extends Error {
  readonly statusCode: number;
  readonly isTimeout: boolean;

  constructor(message: string, statusCode = 502, isTimeout = false) {
    super(message);
    this.name = 'UpstreamApiError';
    this.statusCode = statusCode;
    this.isTimeout = isTimeout;
  }
}

/**
 * Fetches JSON from an upstream endpoint with an explicit timeout and sanitized error output.
 */
export async function fetchJsonWithTimeout<T>(
  url: string,
  headers: Record<string, string> = {},
  timeoutMs = 7500
): Promise<T> {
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        ...headers,
      },
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      throw new UpstreamApiError(
        `Upstream provider responded with HTTP ${response.status}`,
        response.status,
        false
      );
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof UpstreamApiError) {
      throw error;
    }
    const err = error as { name?: string; message?: string };
    const isTimeout = err?.name === 'TimeoutError' || err?.name === 'AbortError';
    throw new UpstreamApiError(
      isTimeout
        ? 'Upstream railway provider request timed out.'
        : 'Unable to reach upstream railway provider.',
      isTimeout ? 504 : 502,
      isTimeout
    );
  }
}
