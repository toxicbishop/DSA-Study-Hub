import type { GetServerSidePropsContext } from "next";
import { StrictMode } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import AdminPage, { getServerSideProps } from "../../pages/admin";

const replace = vi.hoisted(() => vi.fn());
vi.mock("next/router", () => ({ useRouter: () => ({ replace, asPath: "/admin" }) }));

const stats = {
  totalUsers: 2, totalIssues: 1, openIssues: 0, serverUptime: 1,
  nodeVersion: "test", environment: "test", recentUsers: [],
};

beforeEach(() => {
  vi.stubEnv("API_URL", "https://example.test/");
  vi.stubGlobal("fetch", vi.fn());
  replace.mockReset();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

async function visit(cookies: Record<string, string>) {
  const setHeader = vi.fn();
  const result = await getServerSideProps({
    req: { cookies }, res: { setHeader },
  } as unknown as GetServerSidePropsContext);
  expect(setHeader).toHaveBeenCalledWith("Cache-Control", "private, no-store");
  if (!("props" in result)) throw new Error("Expected page props");
  const props = await result.props;
  render(<StrictMode><AdminPage {...props} /></StrictMode>);
  return props;
}

it("keeps the dashboard hidden from guests and ordinary learners", async () => {
  await visit({ accessToken: "learner" });
  expect(fetch).not.toHaveBeenCalled();
  expect(screen.getByLabelText("Admin password")).toBeInTheDocument();
  expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
  expect(screen.queryByText("Curriculum distribution")).not.toBeInTheDocument();
});

it.each([401, 403, 500])("fails closed on a %i admin check", async status => {
  vi.mocked(fetch).mockResolvedValueOnce(Response.json({ success: false }, { status }));
  const props = await visit({ admin_session: "expired" });
  expect(props.stats).toBeNull();
  expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: status === 500 ? "Try again" : "Authenticate" })).toBeEnabled();
});

it("uses one verified stats request even in Strict Mode and locks on expiry", async () => {
  vi.mocked(fetch).mockResolvedValueOnce(Response.json({ success: true, data: stats }));
  await visit({ admin_session: "session", accessToken: "learner" });
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch).toHaveBeenCalledWith("https://example.test/api/admin/stats",
    expect.objectContaining({ headers: { Cookie: "admin_session=session" } }));
  vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 401 }));
  fireEvent.click(screen.getByRole("tab", { name: "Learners" }));
  expect(await screen.findByLabelText("Admin password")).toBeInTheDocument();
  expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
});

it("blocks duplicate sign-ins and unlocks the form after a failed request", async () => {
  await visit({});
  const input = screen.getByLabelText("Admin password");
  fireEvent.change(input, { target: { value: "test" } });
  vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 401 }));
  const form = input.closest("form")!;
  fireEvent.submit(form);
  fireEvent.submit(form);
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button")).toBeDisabled();
  expect(await screen.findByRole("alert")).toBeInTheDocument();
  expect(input).toBeEnabled();
  vi.mocked(fetch).mockResolvedValueOnce(Response.json({ success: true }));
  fireEvent.submit(form);
  await waitFor(() => expect(replace).toHaveBeenCalledWith("/admin"));
  expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
});
