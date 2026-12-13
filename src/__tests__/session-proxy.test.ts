import type { NextApiRequest, NextApiResponse } from "next";
import { afterEach, expect, it, vi } from "vitest";
import proxy from "../../pages/api/proxy/[...path]";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it.each([
  ["auth/me", 401, false, false],
  ["auth/me", 401, true, true],
  ["users/profile", 403, true, true],
  ["auth/me", 200, true, false],
  ["admin/stats", 401, true, false],
  ["issues", 403, true, false],
] as const)("marks refresh eligibility for %s (%i, cookie %s)", async (
  route, status, hasCookie, shouldRefresh,
) => {
  vi.stubEnv("API_URL", "https://example.test");
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(
    new Response(null, { status, headers: { "X-Session-Refresh": "untrusted" } }),
  ));
  const headers = new Headers();
  const req = {
    method: "GET",
    query: { path: route.split("/") },
    cookies: hasCookie ? { refreshToken: "private-token" } : {},
    headers: {},
    socket: {},
  } as unknown as NextApiRequest;
  const res = {
    setHeader: headers.set.bind(headers),
    removeHeader: headers.delete.bind(headers),
    status: vi.fn().mockReturnThis(),
    send: vi.fn(),
  } as unknown as NextApiResponse;
  await proxy(req, res);
  expect(res.status).toHaveBeenCalledWith(status);
  expect(headers.get("X-Session-Refresh")).toBe(shouldRefresh ? "available" : null);
  expect(headers.get("Cache-Control")).toContain("no-store");
});
