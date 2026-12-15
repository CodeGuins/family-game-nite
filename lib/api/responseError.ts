// Client-side: turn a failed API response into a message worth showing.
// Tolerates non-JSON bodies (e.g. a platform error page).
export async function responseError(res: Response, fallback: string): Promise<string> {
  const body = (await res.json().catch(() => null)) as { error?: unknown } | null;
  if (body && typeof body.error === "string" && body.error) {
    return body.error;
  }
  return `${fallback} (HTTP ${res.status})`;
}

export const NETWORK_ERROR = "Couldn't reach the server — check your connection and try again.";
