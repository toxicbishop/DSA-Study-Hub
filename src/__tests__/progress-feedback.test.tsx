import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useLearnerProgress } from "../hooks/useLearnerProgress";
import { secureFetch } from "../utils/api";

vi.mock("../utils/api", () => ({ secureFetch: vi.fn() }));
const request = vi.mocked(secureFetch);

beforeEach(() => {
  localStorage.clear();
  request.mockReset();
  request.mockResolvedValue(new Response(null, { status: 401 }));
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Progress feedback", () => {
  it("recovers from invalid local data and saves the new completion", async () => {
    localStorage.setItem("completedPrograms", "invalid");
    const { result } = renderHook(useLearnerProgress);
    await waitFor(() => expect(result.current.progressReady).toBe(true));
    await act(() => result.current.toggleProgramComplete("program1"));
    expect(result.current.saveStatus).toBe("Saved in this browser");
    expect(localStorage.getItem("completedPrograms")).toBe('["program1"]');
  });

  it("keeps session progress when browser writes fail", async () => {
    const { result } = renderHook(useLearnerProgress);
    await waitFor(() => expect(result.current.progressReady).toBe(true));
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("Storage denied");
    });
    await act(() => result.current.toggleProgramComplete("program2"));
    expect(result.current.saveStatus).toBe("This session only");
    expect(result.current.completedPrograms).toEqual(["program2"]);
  });

  it.each([true, false])("checks the server acknowledgment (%s)", async success => {
    request.mockResolvedValueOnce(Response.json({
      success: true, user: { completedPrograms: ["program3"] },
    })).mockResolvedValueOnce(Response.json({ success }));
    const { result } = renderHook(useLearnerProgress);
    await waitFor(() => expect(result.current.progressReady).toBe(true));
    await act(() => result.current.toggleProgramComplete("program4"));
    expect(request).toHaveBeenLastCalledWith("/api/proxy/users/progress", {
      method: "PUT",
      body: JSON.stringify({ completedPrograms: ["program3", "program4"] }),
    });
    expect(result.current.saveStatus).toBe(success ? "Synced to your account" : "Saved in this browser");
  });
});
