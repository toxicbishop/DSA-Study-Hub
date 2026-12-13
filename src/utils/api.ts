import { getCsrfToken } from "./csrf";

export async function secureFetch(url: string, options: RequestInit = {}) {
  const isFormData = options.body instanceof FormData;

  const headers: Record<string, string> = {
    "X-XSRF-TOKEN": getCsrfToken() || "",
    ...(options.headers as Record<string, string>),
  };

  if (!isFormData && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  // URLs are now always relative (same-origin), proxying to the backend
  let requestUrl = url;

  // Make sure we resolve absolute path correctly if a relative path was somehow provided
  if (typeof window !== "undefined" && !requestUrl.startsWith('http')) {
      requestUrl = new URL(requestUrl, window.location.origin).toString();
  }

  const defaultOptions: RequestInit = {
    ...options,
    credentials: "include",
    headers,
  };

  let response;
  try {
    response = await fetch(requestUrl, defaultOptions);
  } catch (err: unknown) {
    if (!options.signal?.aborted) {
      console.warn("[secureFetch] Network error for URL:", requestUrl, "-", err instanceof Error ? err.message : String(err));
    }
    throw err;
  }

  // Only retry learner requests for which the proxy saw a refresh cookie.
  if (
    (response.status === 401 || response.status === 403) &&
    response.headers.get("X-Session-Refresh") === "available" &&
    !options.signal?.aborted
  ) {
    const refreshRes = await fetch(
      `/api/proxy/auth/refresh`,
      {
        method: "POST",
        credentials: "include",
        signal: options.signal,
        headers: {
          "X-XSRF-TOKEN": getCsrfToken() || "",
        },
      },
    );

    if (refreshRes.ok) {
      headers["X-XSRF-TOKEN"] = getCsrfToken() || "";
      response = await fetch(requestUrl, defaultOptions);
    }
  }

  return response;
}
