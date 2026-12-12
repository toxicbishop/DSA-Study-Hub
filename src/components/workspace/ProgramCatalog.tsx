import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Search, SearchX } from "lucide-react";
import { Button } from "../Button";
import { PROGRAM_ROWS } from "../../data/program-meta";
import {
  filterPrograms,
  type CompletionFilter,
} from "../../data/learner-progress";

export function ProgramCatalog({
  completed = [],
  learner = false,
}: {
  completed?: string[];
  learner?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState<CompletionFilter>("all");
  const rows = filterPrograms(query, category, status, completed);
  const categories = [
    ...new Set(PROGRAM_ROWS.map((program) => program.category)),
  ];
  return (
    <section aria-label={learner ? "Study progress" : "Program catalog"}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-semibold">
          {learner ? "Your program checklist" : "Program catalog"}
        </h2>
        <span
          aria-live="polite"
          aria-atomic="true"
          className="font-mono text-xs text-muted-foreground"
        >
          {rows.length} / {PROGRAM_ROWS.length} programs
        </span>
      </div>
      <div className="mb-4 flex flex-wrap gap-3">
        <label className="flex min-w-0 flex-1 basis-56 items-center gap-2 rounded-md border bg-background px-3">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            aria-label="Search programs"
            placeholder="Search programs…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-10 min-w-0 w-full bg-transparent text-sm outline-none"
          />
        </label>
        <select
          aria-label="Program category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className="h-10 max-w-full rounded-md border bg-background px-3 text-sm"
        >
          <option value="all">All categories</option>
          {categories.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        {learner && (
          <div
            aria-label="Completion filter"
            className="flex max-w-full gap-1 rounded-md border bg-background p-1"
          >
            {(["all", "remaining", "completed"] as const).map((filter) => (
              <Button
                key={filter}
                size="sm"
                variant={status === filter ? "secondary" : "ghost"}
                aria-pressed={status === filter}
                onClick={() => setStatus(filter)}
                className="capitalize"
              >
                {filter}
              </Button>
            ))}
          </div>
        )}
      </div>
      <div className="overflow-hidden rounded-md border bg-card shadow-sheet">
        <div className="hidden grid-cols-[4rem_minmax(0,1fr)_8rem_6rem_7rem] gap-3 border-b bg-muted px-5 py-3 font-mono text-[11px] uppercase tracking-widest text-muted-foreground md:grid">
          <span>No.</span>
          <span>Program</span>
          <span>Category</span>
          <span>Level</span>
          <span className="text-right">
            {learner ? "Progress" : "Visualizer"}
          </span>
        </div>
        <ul>
          {rows.map((program) => {
            const done = completed.includes(program.id);
            return (
              <li key={program.id} className="border-b last:border-b-0">
                <Link
                  href={`/program/${program.id}`}
                  className="group grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-3 px-4 py-4 hover:bg-accent/50 md:grid-cols-[4rem_minmax(0,1fr)_8rem_6rem_7rem] md:px-5"
                >
                  <span className="font-mono text-xs text-muted-foreground">
                    {program.code}
                  </span>
                  <div className="min-w-0">
                    <span className="block text-sm font-medium group-hover:text-primary">
                      {program.title}
                    </span>
                    <span className="mt-1 block font-mono text-[11px] text-muted-foreground md:hidden">
                      {program.category} · {program.difficulty}
                    </span>
                  </div>
                  <span className="hidden text-xs text-muted-foreground md:block">
                    {program.category}
                  </span>
                  <span
                    className={`hidden font-mono text-xs md:block ${program.difficulty === "Easy" ? "text-state-done" : program.difficulty === "Hard" ? "text-state-error" : "text-state-progress"}`}
                  >
                    {program.difficulty}
                  </span>
                  <span className="flex items-center justify-end gap-1 font-mono text-[11px]">
                    {learner ? (
                      done ? (
                        <>
                          <Check
                            aria-hidden="true"
                            className="size-4 text-state-done"
                          />
                          <span className="sr-only sm:hidden">Completed</span>
                          <span className="hidden text-state-done sm:inline">
                            Done
                          </span>
                        </>
                      ) : (
                        <span className="text-muted-foreground">To do</span>
                      )
                    ) : (
                      <>
                        <span className="hidden text-state-done sm:inline">
                          Available
                        </span>
                        <ArrowUpRight className="size-4 text-primary" />
                      </>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        {rows.length === 0 && (
          <div className="flex flex-col items-center py-12 text-center">
            <SearchX className="mb-3 size-6 text-muted-foreground" />
            <h3 className="font-medium">No programs found</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different search or filter.
            </p>
            <Button
              variant="ghost"
              className="mt-3"
              onClick={() => {
                setQuery("");
                setCategory("all");
                setStatus("all");
              }}
            >
              Clear filters
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
