import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ProgramVisualizer } from "../components/ProgramVisualizer";

afterEach(cleanup);

function currentState() {
  return screen.getByRole("complementary", { name: "Current state" });
}

function value(label: string) {
  const term = within(currentState()).getByText(label, { selector: "dt" });
  return term.nextElementSibling?.textContent;
}

function click(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

describe("Program visualizers", () => {
  it.each([
    ["program1", "Selected day", "None", "Monday"],
    ["program2", "Text index", "None", "0"],
    ["program4", "Current token", "None", "("],
    ["program5a", "Top value", "Empty", "6"],
    ["program5b", "Peg C", "Empty", "1"],
    ["program7", "Active node", "None", "Alice"],
    ["program8", "Active node", "None", "Alice"],
    ["program9", "Running sum", "0", "36"],
    ["program10", "Active node", "None", "20"],
    ["program11", "Active vertex", "None", "A"],
    ["program12", "Slot value", "Empty", "25"],
  ])("keeps %s in sync with stepping and reset", (id, label, initial, next) => {
    render(<ProgramVisualizer id={id} />);
    const state = currentState();
    expect(state).toHaveTextContent("Step 1 of");
    expect(value(label)).toBe(initial);
    const action = state.querySelector("p")?.textContent;
    click("Next step");
    expect(state).toHaveTextContent("Step 2 of");
    expect(state.querySelector("p")?.textContent).not.toBe(action);
    expect(value(label)).toBe(next);
    expect(state).not.toHaveTextContent(/\{"|\[object Object\]|undefined/);
    click("Reset visualizer");
    expect(value(label)).toBe(initial);
  });

  it("summarizes the week and names the record being edited", () => {
    render(<ProgramVisualizer id="program1" />);
    expect(currentState()).toHaveTextContent("Step 1 of 9");
    expect(value("Array size")).toBe("7");
    expect(value("Editing")).toBe("No");
    expect(currentState()).not.toHaveTextContent(/selectedIndex|records|Monday/);
    click("Edit Wednesday");
    expect(value("Editing")).toBe("Wednesday");
    click("Cancel");
    expect(value("Editing")).toBe("No");
  });

  it("summarizes long replacements and keeps the full output in the lab", () => {
    render(<ProgramVisualizer id="program2" />);
    const replacement = "0123456789AB";
    fireEvent.change(screen.getByLabelText("Text"), {
      target: { value: "AAAA" },
    });
    fireEvent.change(screen.getByLabelText("Pattern"), {
      target: { value: "A" },
    });
    fireEvent.change(screen.getByLabelText("Replacement"), {
      target: { value: replacement },
    });
    const next = screen.getByRole("button", { name: "Next step" });
    for (let i = 0; i < 9; i++) fireEvent.click(next);
    expect(currentState()).toHaveTextContent("Replacement complete.");
    expect(value("Replacements")).toBe("4");
    expect(value("Output")).toBe("48 characters");
    expect(screen.getByText(replacement.repeat(4))).toBeInTheDocument();
  });

  it("advances Hanoi from the initial pegs to its first move", () => {
    render(<ProgramVisualizer id="program5b" />);
    expect(screen.getByRole("img")).toHaveAttribute(
      "aria-label",
      "Peg A, bottom to top: 3, 2, 1. Peg B, bottom to top: empty. Peg C, bottom to top: empty",
    );
    click("Next step");
    expect(screen.getByRole("img")).toHaveAttribute(
      "aria-label",
      "Peg A, bottom to top: 3, 2. Peg B, bottom to top: empty. Peg C, bottom to top: 1",
    );
    expect(currentState()).toHaveTextContent("Move 1: disk 1 from A to C.");
    expect(value("Moves")).toBe("1 of 7");
  });

  it("clears the state panel for an unknown visualizer", () => {
    const { rerender } = render(<ProgramVisualizer id="program12" />);
    expect(currentState()).toBeInTheDocument();
    rerender(<ProgramVisualizer id="unknown" />);
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("not yet available");
  });

  it("reports the stack top in LIFO order and handles underflow", () => {
    render(<ProgramVisualizer id="program3" />);
    expect(currentState()).not.toHaveTextContent("Step");
    click("Push");
    expect(value("Top index")).toBe("0");
    fireEvent.change(screen.getByLabelText("Stack value"), {
      target: { value: "B" },
    });
    click("Push");
    expect(value("Top value")).toBe("B");
    click("Pop");
    expect(value("Top value")).toBe("A");
    click("Pop");
    expect(value("Top value")).toBe("Empty");
    click("Pop");
    expect(currentState()).toHaveTextContent("underflow");
  });

  it("follows the palindrome trace when switching stack modes", () => {
    render(<ProgramVisualizer id="program3" />);
    fireEvent.mouseDown(screen.getByRole("tab", { name: /palindrome/i }), {
      button: 0,
    });
    click("Next step");
    expect(value("Top value")).toBe("M");
    expect(value("Reversed")).toBe("Empty");
  });

  it("shows zero-based queue pointers and clears them after dequeue", () => {
    render(<ProgramVisualizer id="program6" />);
    expect(currentState()).not.toHaveTextContent("Step");
    click("Enqueue");
    expect(value("Front index")).toBe("0");
    expect(value("Rear index")).toBe("0");
    expect(value("Dequeue order")).toBe("A");
    expect(screen.getByRole("img")).toHaveAttribute(
      "aria-label",
      "Queue slots: 0=A, 1=empty, 2=empty, 3=empty, 4=empty. Front 0, rear 0.",
    );
    click("Dequeue");
    expect(value("Front index")).toBe("None");
    expect(value("Rear index")).toBe("None");
    expect(value("Dequeue order")).toBe("Empty");
  });

  it("updates the head and both links after a doubly linked list insertion", () => {
    render(<ProgramVisualizer id="program8" />);
    click("Insert front");
    expect(value("Head")).toBe("Diana");
    const [head, second] = screen.getAllByRole("article");
    expect(head).toHaveTextContent("Node 4");
    expect(head).toHaveTextContent("prev → NULL");
    expect(head).toHaveTextContent("next → 1");
    expect(second).toHaveTextContent("prev → 4");
  });
});
