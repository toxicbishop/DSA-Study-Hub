import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { PROGRAM_ROWS } from "../data/program-meta";

const DIFF: Record<string, string> = {
  Easy: "text-state-done",
  Medium: "text-state-progress",
  Hard: "text-state-error",
};

export function ProgramIndex({ completed }: { completed: string[] }) {
  return (
    <div className="overflow-hidden rounded-md border bg-card shadow-sheet">
      {/* column heads, laptop and up */}
      <div className="hidden grid-cols-[4rem_minmax(0,1fr)_9rem_6rem_6rem_7rem] gap-4 border-b bg-muted px-5 py-2.5 font-mono text-[11px] uppercase tracking-widest text-muted-foreground md:grid">
        <span>No.</span>
        <span>Program</span>
        <span>Group</span>
        <span>Level</span>
        <span>Time</span>
        <span className="text-right">Status</span>
      </div>
      <ol>
        {PROGRAM_ROWS.map((p, i) => {
          const done = completed.includes(p.id);
          return (
            <li key={p.id} className="animate-rise border-b last:border-b-0" style={{ animationDelay: `${i * 40}ms` }}>
              <Link
                href={`/program/${p.id}`}
                className="group grid grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-4 py-3.5 transition-colors hover:bg-accent md:grid-cols-[4rem_minmax(0,1fr)_9rem_6rem_6rem_7rem] md:px-5"
              >
                <span className="row-span-2 font-mono text-sm text-muted-foreground md:row-span-1">{p.code}</span>
                <span className="min-w-0 truncate font-medium group-hover:text-primary">{p.title}</span>
                <span className="justify-self-end md:hidden">
                  <StatusPill done={done} />
                </span>
                <span className="col-start-2 col-end-4 flex gap-3 font-mono text-xs text-muted-foreground md:hidden">
                  <span>{p.category}</span>
                  <span className={DIFF[p.difficulty]}>{p.difficulty}</span>
                  <span>{p.time}</span>
                </span>
                <span className="hidden truncate text-sm text-muted-foreground md:block">{p.category}</span>
                <span className={"hidden font-mono text-xs md:block " + (DIFF[p.difficulty] ?? "")}>{p.difficulty}</span>
                <span className="hidden font-mono text-xs text-muted-foreground md:block">{p.time}</span>
                <span className="hidden items-center justify-end gap-2 md:flex">
                  <StatusPill done={done} />
                  <ArrowUpRight className="size-4 text-muted-foreground opacity-40 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary group-hover:opacity-100" />
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function StatusPill({ done }: { done: boolean }) {
  return done ? (
    <span className="inline-flex items-center gap-1 rounded-sm bg-state-done/15 px-2 py-0.5 font-mono text-[11px] text-state-done">
      <Check className="size-3" /> done
    </span>
  ) : (
    <span className="inline-flex items-center rounded-sm border px-2 py-0.5 font-mono text-[11px] text-state-idle">
      to do
    </span>
  );
}
