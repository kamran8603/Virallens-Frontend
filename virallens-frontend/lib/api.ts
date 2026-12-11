export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
  }
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

export async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, { ...options, credentials: 'same-origin', cache: 'no-store' });
  } catch {
    throw new Error('Could not reach the server. Please try again.');
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = typeof data === 'string' ? data : data?.message;
    throw new ApiError(
      typeof message === 'string' && message.trim()
        ? message.trim()
        : `The server could not complete the request (${response.status}).`,
      response.status,
    );
  }
  if (data === null) throw new Error('The server returned an unreadable response.');
  return data as T;
}
