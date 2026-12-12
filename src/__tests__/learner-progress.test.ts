import { describe, expect, it } from "vitest";
import {
  filterPrograms,
  progressCsv,
  summarizeProgress,
} from "../data/learner-progress";

describe("Learner progress", () => {
  it("counts only the thirteen known programs and ignores duplicate completion marks", () => {
    const summary = summarizeProgress([
      "program1",
      "program1",
      "program3",
      "unknown",
    ]);
    expect(summary.done.map((program) => program.id)).toEqual([
      "program1",
      "program3",
    ]);
    expect(summary.remaining).toHaveLength(11);
    expect(summary.percent).toBe(15);
    expect(summary.next?.id).toBe("program2");
  });
  it("shows 100 percent and no next program when all thirteen are complete", () => {
    const ids = [
      "program1",
      "program2",
      "program3",
      "program4",
      "program5a",
      "program5b",
      "program6",
      "program7",
      "program8",
      "program9",
      "program10",
      "program11",
      "program12",
    ];
    expect(summarizeProgress(ids)).toMatchObject({
      percent: 100,
      remaining: [],
      next: undefined,
    });
  });
  it("filters completed programs without changing the stored checklist", () => {
    const completed = ["program1", "program3"];
    expect(
      filterPrograms("stack", "all", "completed", completed).map(
        (program) => program.id,
      ),
    ).toEqual(["program3"]);
    expect(filterPrograms("", "all", "remaining", completed)).toHaveLength(11);
    expect(completed).toEqual(["program1", "program3"]);
  });
  it("exports the exact completion state for every program", () => {
    const csv = progressCsv(["program1"]);
    expect(csv.split("\n")).toHaveLength(14);
    expect(csv).toContain('"P01","Weekly activity calendar"');
    expect(csv.split("\n")[1]).toContain('"Completed"');
    expect(csv.split("\n")[2]).toContain('"Not completed"');
  });
});
