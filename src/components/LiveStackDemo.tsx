import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";

/** Looping push/pop demo for the home sheet: a stack checking whether "RACECAR" is a palindrome. */
const WORD = "RACECAR".split("");
type Phase = "push" | "pop" | "done";

export function LiveStackDemo() {
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = WORD.length * 2 + 3;

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setStep(WORD.length * 2);
      return;
    }
    if (paused) return;
    const t = setInterval(() => setStep((s) => (s + 1) % total), 700);
    return () => clearInterval(t);
  }, [total, paused]);

  const pushed = Math.min(step, WORD.length);
  const popped = Math.max(0, Math.min(step - WORD.length, WORD.length));
  const phase: Phase = step < WORD.length ? "push" : step < WORD.length * 2 ? "pop" : "done";
  const stack = WORD.slice(0, pushed - popped);
  const reversed = WORD.slice().reverse().slice(0, popped);


  return (
    <div className="space-y-3">
    <div className="rounded-md border bg-card shadow-sheet">
      <div className="flex items-center justify-between border-b px-4 py-2.5 font-mono text-xs text-muted-foreground">
        <span>P03 · stack.palindrome("RACECAR")</span>
        <span className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPaused((v) => !v)}
            aria-label={paused ? "Resume demo" : "Pause demo"}
            className="grid size-6 place-items-center rounded-sm border hover:bg-muted hover:text-foreground"
          >
            {paused ? <Play className="size-3" /> : <Pause className="size-3" />}
          </button>
        <span className="flex items-center gap-1.5">
          <span
            className={
              "size-2 rounded-full " +
              (phase === "done" ? "bg-state-done" : "animate-pulse bg-state-progress")
            }
          />
          {phase === "push" ? "pushing" : phase === "pop" ? "popping" : "match"}
        </span>
        </span>
      </div>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-6 p-5 sm:p-6">
        <div className="flex h-72 w-20 flex-col-reverse gap-1.5 rounded-sm border-x-2 border-b-2 border-foreground p-1.5">
          <AnimatePresence initial={false}>
            {stack.map((ch, i) => (
              <motion.div
                key={`${i}-${ch}`}
                initial={{ y: -60, opacity: 0, scale: 0.8 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ x: 80, opacity: 0, rotate: 8 }}
                transition={{ type: "spring", stiffness: 420, damping: 26 }}
                className={
                  "grid h-8 place-items-center rounded-sm font-mono text-sm font-medium " +
                  (i === stack.length - 1 ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground")
                }
              >
                {ch}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <div className="flex min-w-0 flex-col justify-between gap-4">
          <div>
            <p className="mb-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">input</p>
            <div className="flex flex-wrap gap-1">
              {WORD.map((ch, i) => (
                <span
                  key={i}
                  className={
                    "grid size-8 place-items-center rounded-sm border font-mono text-sm transition-colors duration-300 " +
                    (i < pushed ? "border-primary text-primary" : "text-muted-foreground")
                  }
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">popped</p>
            <div className="flex min-h-8 flex-wrap gap-1">
              {reversed.map((ch, i) => (
                <motion.span
                  key={i}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className={
                    "grid size-8 place-items-center rounded-sm font-mono text-sm " +
                    (ch === WORD[i] ? "bg-muted text-state-done" : "bg-muted text-state-error")
                  }
                >
                  {ch}
                </motion.span>
              ))}
            </div>
          </div>
          <AnimatePresence>
            {phase === "done" && (
              <motion.p
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-sm border border-state-done bg-muted px-3 py-2 font-mono text-sm text-state-done"
              >
                ✓ reads the same both ways
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>

    </div>
  );
}
