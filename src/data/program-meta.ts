import { programsData } from "./programs";

/** Human titles for each program, taken from the repo's visualizer headings. */
export const PROGRAM_TITLES: Record<string, string> = {
  program1: "Weekly activity calendar",
  program2: "Pattern matching & replacement",
  program3: "Stack operations & palindrome",
  program4: "Infix to postfix conversion",
  program5a: "Postfix evaluation",
  program5b: "Tower of Hanoi",
  program6: "Circular queue",
  program7: "Singly linked list",
  program8: "Doubly linked list",
  program9: "Polynomials on a circular list",
  program10: "Binary search tree",
  program11: "Graph traversal (BFS / DFS)",
  program12: "Hash table, linear probing",
};

export type ProgramRow = (typeof programsData)[number] & { title: string; code: string };

export const PROGRAM_ROWS: ProgramRow[] = programsData.map((p) => ({
  ...p,
  title: PROGRAM_TITLES[p.id] ?? p.name,
  code: "P" + p.name.replace("Program ", "").padStart(p.name.endsWith("A") || p.name.endsWith("B") ? 3 : 2, "0"),
}));
