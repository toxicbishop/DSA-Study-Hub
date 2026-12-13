import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock csrf module
vi.mock("../utils/csrf", () => ({
  getCsrfToken: vi.fn(() => "mock-csrf-token"),
}));

describe("secureFetch", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ success: true }),
    });
  });

  it("passes relative URLs directly to fetch", async () => {
    const { secureFetch } = await import("../utils/api");

    await secureFetch("/api/proxy/test");

    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringMatching(/(^|\/api\/proxy\/test$)|\/api\/proxy\/test/),
      expect.objectContaining({
        credentials: "include",
        headers: expect.objectContaining({
          "X-XSRF-TOKEN": "mock-csrf-token",
          "Content-Type": "application/json",
        }),
      })
    );
  });

  it("includes CSRF token in headers", async () => {
    const { secureFetch } = await import("../utils/api");

    await secureFetch("/api/proxy/data");

    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({
          "X-XSRF-TOKEN": "mock-csrf-token",
        }),
      })
    );
  });

  it.each([401, 403])("does not refresh an unmarked %i response", async status => {
    const { secureFetch } = await import("../utils/api");
    vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status }));
    const response = await secureFetch("/api/proxy/auth/me");
    expect(response.status).toBe(status);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it.each([401, 403])("refreshes a recoverable %i once and retries", async status => {
    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, {
        status,
        headers: { "X-Session-Refresh": "available" },
      }))
      .mockResolvedValueOnce({ ok: true, status: 200 }) // refresh call
      .mockResolvedValueOnce({ ok: true, status: 200 }); // retry

    globalThis.fetch = mockFetch;

    const { secureFetch } = await import("../utils/api");
    await secureFetch("/api/proxy/auth/me");

    // Should have called fetch 3 times: original, refresh, retry
    expect(mockFetch).toHaveBeenCalledTimes(3);
    expect(mockFetch).toHaveBeenCalledWith(
      "/api/proxy/auth/refresh",
      expect.objectContaining({ method: "POST", credentials: "include" })
    );
  });
});
