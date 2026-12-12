import { PROGRAM_ROWS, type ProgramRow } from "./program-meta";

export type CompletionFilter = "all" | "completed" | "remaining";

export function summarizeProgress(completed: readonly string[]) {
  const done = PROGRAM_ROWS.filter((program) => completed.includes(program.id));
  const remaining = PROGRAM_ROWS.filter(
    (program) => !completed.includes(program.id),
  );
  const categories = [
    ...new Set(PROGRAM_ROWS.map((program) => program.category)),
  ].map((name) => {
    const programs = PROGRAM_ROWS.filter(
      (program) => program.category === name,
    );
    return {
      name,
      total: programs.length,
      done: programs.filter((program) => completed.includes(program.id)).length,
    };
  });
  return {
    done,
    remaining,
    categories,
    percent: Math.round((done.length / PROGRAM_ROWS.length) * 100),
    next: remaining[0],
  };
}

export function filterPrograms(
  query: string,
  category: string,
  status: CompletionFilter,
  completed: readonly string[],
): ProgramRow[] {
  const needle = query.trim().toLowerCase();
  return PROGRAM_ROWS.filter((program) => {
    const done = completed.includes(program.id);
    return (
      (category === "all" || program.category === category) &&
      (status === "all" || (status === "completed" ? done : !done)) &&
      `${program.code} ${program.title} ${program.category}`
        .toLowerCase()
        .includes(needle)
    );
  });
}

export function progressCsv(completed: readonly string[]) {
  const quote = (value: string) => `"${value.replaceAll('"', '""')}"`;
  return [
    "Program,Title,Category,Status",
    ...PROGRAM_ROWS.map((program) =>
      [
        program.code,
        program.title,
        program.category,
        completed.includes(program.id) ? "Completed" : "Not completed",
      ]
        .map(quote)
        .join(","),
    ),
  ].join("\n");
}

export function downloadCsv(contents: string, name: string) {
  const url = URL.createObjectURL(
    new Blob([contents], { type: "text/csv;charset=utf-8;" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
