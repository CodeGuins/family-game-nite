// Thrown from inside a store.mutate() updater (or anywhere in a route) for
// an expected, user-facing failure, e.g. "No active challenge for this player".
export class BadRequestError extends Error {}

// Every API failure goes back as JSON `{ error }` so the client can show it:
// 400 for BadRequestError, 500 (and a server log) for anything unexpected,
// such as storage misconfiguration.
export function errorResponse(err: unknown): Response {
  if (err instanceof BadRequestError) {
    return Response.json({ error: err.message }, { status: 400 });
  }
  console.error(err);
  const message = err instanceof Error && err.message ? err.message : "Something went wrong";
  return Response.json({ error: message }, { status: 500 });
}
