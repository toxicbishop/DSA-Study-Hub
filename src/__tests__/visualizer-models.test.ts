import { describe, expect, it } from "vitest";
import {
  DEFAULT_TERMS,
  emptyQueue,
  hashTrace,
  matchTrace,
  palindromeTrace,
  polynomialTrace,
  queueOperation,
} from "../components/visualizers/trace-models";
import {
  DEFAULT_EDGES,
  graphTrace,
  treeTrace,
} from "../components/visualizers/tree-graph-models";

describe("Deterministic visualizer algorithms", () => {
  it("replaces every non-overlapping match", () => {
    expect(matchTrace("AAAAA", "AA", "X").at(-1)?.output).toBe("XXA");
    expect(matchTrace("ABC", "Z", "X").at(-1)?.output).toBe("ABC");
    expect(matchTrace("ABC", "", "X").at(-1)?.error).toBe(true);
  });
  it("reverses a word through push and pop operations", () => {
    expect(palindromeTrace("MADAM").at(-1)).toEqual(
      expect.objectContaining({ reversed: "MADAM", stack: [], done: true }),
    );
    expect(palindromeTrace("AB").at(-1)?.reversed).toBe("BA");
  });
  it("wraps queue pointers without overwriting live entries", () => {
    let queue = emptyQueue();
    for (const value of ["A", "B", "C", "D", "E"])
      queue = queueOperation(queue, "enqueue", value);
    expect(queueOperation(queue, "enqueue", "F").error).toBe(true);
    queue = queueOperation(queue, "dequeue");
    queue = queueOperation(queue, "enqueue", "F");
    expect(queue).toEqual(
      expect.objectContaining({
        front: 1,
        rear: 0,
        count: 5,
        slots: ["F", "B", "C", "D", "E"],
      }),
    );
  });
  it("probes collisions across the hash-table boundary", () => {
    const slots = Array<number | null>(10).fill(null);
    slots[9] = 19;
    expect(hashTrace(slots, 29, "insert").at(-1)).toEqual(
      expect.objectContaining({ active: 0, probed: [9, 0], done: true }),
    );
    const full = Array.from({ length: 10 }, (_, i) => i);
    expect(hashTrace(full, 20, "insert").at(-1)?.error).toBe(true);
    expect(hashTrace(slots, -1, "insert").at(-1)?.error).toBe(true);
  });
  it("evaluates circular polynomial terms and handles an empty list", () => {
    expect(polynomialTrace(DEFAULT_TERMS, 2, 3, 1).at(-1)?.total).toBe(5);
    expect(polynomialTrace([], 2, 3, 1).at(-1)?.total).toBe(0);
    expect(polynomialTrace(DEFAULT_TERMS, NaN, 3, 1).at(-1)?.error).toBe(true);
  });
  it.each([
    ["inorder", [20, 30, 40, 50, 60, 70, 80]],
    ["preorder", [50, 30, 20, 40, 70, 60, 80]],
    ["postorder", [20, 40, 30, 60, 80, 70, 50]],
  ] as const)("traverses the BST in %s order", (mode, expected) => {
    expect(
      treeTrace([50, 30, 70, 20, 40, 60, 80], mode).at(-1)?.visited,
    ).toEqual(expected);
  });
  it("follows directed edges in BFS and DFS without visiting nodes twice", () => {
    expect(graphTrace(DEFAULT_EDGES, "A", "bfs").at(-1)?.visited).toEqual([
      "A",
      "B",
      "C",
      "D",
      "E",
      "F",
    ]);
    const dfs = graphTrace(DEFAULT_EDGES, "A", "dfs").at(-1)?.visited ?? [];
    expect(dfs[0]).toBe("A");
    expect(new Set(dfs).size).toBe(6);
    expect(graphTrace(DEFAULT_EDGES, "F", "bfs").at(-1)?.visited).toEqual([
      "F",
    ]);
  });
});
