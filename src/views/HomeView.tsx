import { Skeleton } from "../components/Skeleton";
import { ArrowDown, FileText } from "lucide-react";
import { InteractiveRoadmap } from "../components/InteractiveRoadmap";
import { LiveStackDemo } from "../components/LiveStackDemo";
import { ProgramIndex } from "../components/ProgramIndex";
import { PROGRAM_ROWS } from "../data/program-meta";
import { NOTES } from "../data/constants";

export function HomeView({ completedPrograms: completed = [], ready }: { completedPrograms?: string[]; ready: boolean }) {
  const doneCount = PROGRAM_ROWS.filter((p) => completed.includes(p.id)).length;
  const pct = Math.round((doneCount / PROGRAM_ROWS.length) * 100);

  return (
    <div className="min-h-screen grid-paper">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <section className="grid items-center gap-10 py-12 md:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          <div className="animate-rise">
            <p className="mb-5 inline-flex items-center gap-2 rounded-sm border bg-card px-2.5 py-1 font-mono text-xs text-muted-foreground">
              <span className="size-1.5 rounded-full bg-primary" /> BCS304 · Data Structures lab
            </p>
            <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Learn data structures by <span className="text-primary">watching them run.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Thirteen lab programs, each with a step-by-step visualizer and the source in C, C++,
              Python and Java.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#programs"
                className="inline-flex items-center gap-2 rounded-sm bg-primary px-5 py-3 font-medium text-primary-foreground transition-transform hover:-translate-y-0.5 active:translate-y-0"
              >
                Browse programs <ArrowDown className="size-4" />
              </a>
              <a
                href="#notes"
                className="inline-flex items-center gap-2 rounded-sm border bg-card px-5 py-3 font-medium hover:bg-muted"
              >
                <FileText className="size-4" /> Module notes
              </a>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 divide-x rounded-sm border bg-card font-mono">
              {[
                [String(PROGRAM_ROWS.length), "programs"],
                ["4", "languages"],
                [`${pct}%`, "your progress"],
              ].map(([v, l]) => (
                <div key={l} className="px-4 py-3">
                  <dt className="text-[11px] uppercase tracking-widest text-muted-foreground">
                    {l}
                  </dt>
                  <dd className="mt-1 font-display text-2xl font-semibold">{l === "your progress" && !ready ? <Skeleton aria-label="Loading progress" className="h-8 w-12" /> : v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="animate-rise" style={{ animationDelay: "120ms" }}>
            <LiveStackDemo />
          </div>
        </section>

        <section id="programs" className="scroll-mt-20 pb-16">
          <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
            <div className="min-w-0">
              <p className="font-mono text-xs uppercase tracking-widest text-primary">Parts list</p>
              <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight">Programs</h2>
            </div>
            <p className="font-mono text-sm text-muted-foreground">
              {ready ? `${doneCount}/${PROGRAM_ROWS.length} done` : "Loading progress…"}
            </p>
          </div>
          <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-state-done transition-[width] duration-700"
              style={{ width: `${pct}%` }}
            />
          </div>
          <ProgramIndex completed={completed} />
        </section>

        <section id="notes" className="scroll-mt-20 pb-20">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">Reference</p>
          <h2 className="mt-1 mb-5 font-display text-3xl font-semibold tracking-tight">
            Module notes
          </h2>
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {NOTES.map((n, i) => (
              <a
                key={n.file}
                href={`/notes/${n.file}`}
                target="_blank"
                rel="noreferrer"
                className="group rounded-md border bg-card p-4 shadow-sheet transition-transform hover:-translate-y-0.5"
              >
                <span className="font-mono text-xs text-muted-foreground">M0{i + 1} · PDF</span>
                <p className="mt-2 font-display font-semibold group-hover:text-primary">{n.name}</p>
              </a>
            ))}
          </div>
        </section>
        <InteractiveRoadmap completedPrograms={completed} />
      </div>
    </div>
  );
}
