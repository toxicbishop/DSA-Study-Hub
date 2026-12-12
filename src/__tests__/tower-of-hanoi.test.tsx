import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import TowerOfHanoi from "../components/TowerOfHanoi";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("Tower of Hanoi", () => {
  it.each([3, 4, 5, 6])("moves %i disks legally and supports stepping back and resetting", count => {
    render(<TowerOfHanoi />);
    fireEvent.change(screen.getByLabelText("Disks"), { target: { value: count } });
    const next = screen.getByRole("button", { name: "Next step" });
    const pegs: Record<string, number[]> = {
      A: Array.from({ length: count }, (_, i) => count - i), B: [], C: [],
    };
    const board = () => Object.entries(pegs).map(([peg, disks]) =>
      `Peg ${peg}, bottom to top: ${disks.join(", ") || "empty"}`).join(". ");
    const initial = board();
    for (let step = 1; step < 2 ** count; step++) {
      fireEvent.click(next);
      const move = screen.getByRole("status").textContent!.match(/disk (\d+) from ([ABC]) to ([ABC])/)!;
      const disk = Number(move[1]);
      expect(pegs[move[2]].pop()).toBe(disk);
      const dest = pegs[move[3]];
      expect(dest.length === 0 || dest[dest.length - 1] > disk).toBe(true);
      dest.push(disk);
      expect(screen.getByRole("img")).toHaveAccessibleName(board());
    }
    expect(pegs.C).toHaveLength(count);
    expect(next).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Previous step" }));
    expect(next).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Reset visualizer" }));
    expect(screen.getByRole("img")).toHaveAccessibleName(initial);
  });

  it("plays at the selected speed and pauses on request", () => {
    vi.useFakeTimers();
    render(<TowerOfHanoi />);
    fireEvent.change(screen.getByLabelText("Playback speed"), { target: { value: 400 } });
    fireEvent.click(screen.getByRole("button", { name: "Play animation" }));
    act(() => vi.advanceTimersByTime(400));
    expect(screen.getByRole("status")).toHaveTextContent("Move 1: disk 1 from A to C.");
    const state = screen.getByRole("complementary", { name: "Current state" });
    expect(state).toHaveTextContent("Step 2 of 8");
    fireEvent.click(screen.getByRole("button", { name: "Pause animation" }));
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByRole("status")).toHaveTextContent("Move 1:");
    expect(state).toHaveTextContent("Step 2 of 8");
  });
});
