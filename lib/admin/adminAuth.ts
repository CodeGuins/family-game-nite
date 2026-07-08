import { NextRequest } from "next/server";

export function isAdminRequest(req: NextRequest): boolean {
  const provided = req.headers.get("x-admin-password");
  const expected = process.env.ADMIN_PASSWORD;
  return Boolean(expected) && provided === expected;
}

export function unauthorizedResponse() {
  return Response.json({ error: "Unauthorized" }, { status: 401 });
}
