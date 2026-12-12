import {
  BinarySearchTree,
  type BinarySearchTreeNode,
} from "@datastructures-js/binary-search-tree";
import { DirectedGraph } from "graphology";
import { bfsFromNode, dfsFromNode } from "graphology-traversal";
import type { Action } from "./trace-models";

export type TreeNode = {
  value: number;
  x: number;
  y: number;
  parent: number | null;
};
export function buildTree(values: readonly number[]) {
  const tree = new BinarySearchTree<number>((a, b) => a - b);
  values.forEach((value) => {
    if (!tree.has(value)) tree.insert(value);
  });
  return tree;
}
export function treeLayout(values: readonly number[]): TreeNode[] {
  const tree = buildTree(values),
    nodes: TreeNode[] = [];
  let position = 0;
  function walk(
    node: BinarySearchTreeNode<number> | null,
    depth: number,
    parent: number | null,
  ) {
    if (!node) return;
    walk(node.getLeft(), depth + 1, node.getValue());
    nodes.push({
      value: node.getValue(),
      x: 40 + position++ * (560 / Math.max(1, tree.count() - 1)),
      y: 40 + depth * 75,
      parent,
    });
    walk(node.getRight(), depth + 1, node.getValue());
  }
  walk(tree.root(), 0, null);
  return nodes;
}
export type TreeStep = Action & { active: number | null; visited: number[] };
export function treeTrace(
  values: readonly number[],
  mode: "inorder" | "preorder" | "postorder" | "search" | "insert",
  target = 0,
): TreeStep[] {
  const tree = buildTree(values),
    visited: number[] = [];
  const steps: TreeStep[] = [
    { active: null, visited: [], action: `Start ${mode} at the root.` },
  ];
  const record = (
    active: number | null,
    action: string,
    extra: Partial<Action> = {},
  ) => steps.push({ active, visited: [...visited], action, ...extra });
  if (mode === "search" || mode === "insert") {
    let node = tree.root();
    while (node) {
      const value = node.getValue();
      visited.push(value);
      record(
        value,
        `Compare ${target} with ${value}: ${target === value ? "equal" : target < value ? "follow left" : "follow right"}.`,
      );
      if (target === value) {
        record(
          value,
          mode === "search"
            ? `Found ${target}.`
            : `${target} already exists; no duplicate inserted.`,
          { done: true },
        );
        return steps;
      }
      node = target < value ? node.getLeft() : node.getRight();
    }
    record(
      mode === "insert" ? target : null,
      mode === "insert"
        ? `Insert ${target} at the empty child pointer.`
        : `${target} was not found: reached a null pointer.`,
      { done: true },
    );
    return steps;
  }
  const visit = (node: BinarySearchTreeNode<number>) => {
    visited.push(node.getValue());
    record(node.getValue(), `Visit ${node.getValue()} (${mode}).`);
  };
  if (mode === "inorder") tree.traverseInOrder(visit);
  else if (mode === "preorder") tree.traversePreOrder(visit);
  else tree.traversePostOrder(visit);
  record(null, `Traversal complete: ${visited.join(" → ") || "empty tree"}.`, {
    done: true,
  });
  return steps;
}

export const GRAPH_LABELS = ["A", "B", "C", "D", "E", "F"];
export const DEFAULT_EDGES: [string, string][] = [
  ["A", "B"],
  ["A", "C"],
  ["B", "D"],
  ["B", "E"],
  ["C", "F"],
  ["E", "F"],
];
export type GraphStep = Action & {
  active: string | null;
  visited: string[];
  depth: number;
};
export function graphTrace(
  edges: readonly [string, string][],
  start: string,
  mode: "bfs" | "dfs",
): GraphStep[] {
  const graph = new DirectedGraph();
  GRAPH_LABELS.forEach((label) => graph.addNode(label));
  edges.forEach(([from, to]) => {
    if (!graph.hasEdge(from, to)) graph.addEdge(from, to);
  });
  const visited: string[] = [];
  const steps: GraphStep[] = [
    {
      active: null,
      visited: [],
      depth: 0,
      action: `Start ${mode.toUpperCase()} from ${start}.`,
    },
  ];
  if (!graph.hasNode(start))
    return [
      {
        active: null,
        visited: [],
        depth: 0,
        action: "Choose a valid starting vertex.",
        error: true,
      },
    ];
  const traverse = mode === "bfs" ? bfsFromNode : dfsFromNode;
  traverse(
    graph,
    start,
    (node, _attributes, depth) => {
      visited.push(node);
      steps.push({
        active: node,
        visited: [...visited],
        depth,
        action: `Visit ${node} at ${mode === "bfs" ? "distance" : "discovery depth"} ${depth}. Outgoing neighbors: ${graph.outNeighbors(node).join(", ") || "none"}.`,
      });
    },
    { mode: "outbound" },
  );
  const unreachable = GRAPH_LABELS.filter((label) => !visited.includes(label));
  steps.push({
    active: null,
    visited: [...visited],
    depth: 0,
    action: `${mode.toUpperCase()} complete: ${visited.join(" → ")}.${unreachable.length ? ` Unreachable from ${start}: ${unreachable.join(", ")}.` : ""}`,
    done: true,
  });
  return steps;
}
