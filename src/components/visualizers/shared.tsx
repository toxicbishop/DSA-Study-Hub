import {
  useEffect,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";

type VisualizerLabProps = {
  children: ReactNode;
  action: string;
  progress?: { step: number; total: number };
  values: Record<string, string | number>;
};

export function VisualizerLab({
  children,
  action,
  progress,
  values,
}: VisualizerLabProps) {
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]">
      <section className="min-w-0 rounded-md border bg-card p-4 shadow-sheet sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3 border-b pb-4">
          <div>
            <h2 className="font-mono text-[11px] uppercase tracking-widest text-primary">
              Interactive lab
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Change the input, then play or move one step at a time.
            </p>
          </div>
          <span className="hidden items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-state-done sm:inline-flex">
            <span className="size-1.5 rounded-full bg-state-done" />{" "}
            Live
          </span>
        </div>
        <div className="space-y-4">{children}</div>
      </section>
      <aside
        aria-label="Current state"
        className="min-w-0 rounded-md border bg-card p-4 shadow-sheet xl:sticky xl:top-20"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display font-semibold">Current state</h2>
          {progress && (
            <span className="font-mono text-xs text-primary">
              Step {progress.step + 1} of {progress.total}
            </span>
          )}
        </div>
        <p className="mt-2 text-sm leading-relaxed [overflow-wrap:anywhere]">
          {action}
        </p>
        <dl className="mt-4 border-t text-sm">
          {Object.entries(values).map(([label, value]) => (
            <div
              key={label}
              className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-3 border-b py-2.5 last:border-0 last:pb-0"
            >
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="whitespace-pre-wrap text-right font-mono text-[13px] font-medium [overflow-wrap:anywhere]">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </aside>
    </div>
  );
}

export const inputClass =
  "min-w-0 rounded-sm border bg-background px-3 py-2 font-mono text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:opacity-50";

export const labelClass =
  "mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground";

type ControlButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
};

export function ControlButton({
  variant = "secondary",
  className = "",
  type = "button",
  ...props
}: ControlButtonProps) {
  const variants = {
    primary:
      "border-primary bg-primary text-primary-foreground hover:bg-primary/90",
    secondary: "bg-card text-foreground hover:bg-muted",
    danger: "bg-card text-state-error hover:bg-state-error/10",
  };
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-sm border px-3 py-2 text-sm font-medium transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:pointer-events-none disabled:opacity-40 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

/** Shared deterministic playback. Changing an input replaces the trace, never its history. */
export function useTrace<T>(steps: readonly T[]) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const currentIndex = Math.min(index, Math.max(0, steps.length - 1));
  useEffect(() => {
    setIndex(0);
    setPlaying(false);
  }, [steps]);
  useEffect(() => {
    if (!playing) return;
    if (currentIndex >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setIndex((value) => value + 1), 800);
    return () => clearTimeout(timer);
  }, [playing, currentIndex, steps.length]);
  const go = (next: number) => {
    setPlaying(false);
    setIndex(Math.max(0, Math.min(steps.length - 1, next)));
  };
  return {
    current: steps[currentIndex],
    index: currentIndex,
    controls: {
      playing,
      onToggle: () => {
        if (currentIndex === steps.length - 1) setIndex(0);
        setPlaying((value) => !value);
      },
      onPrevious: () => go(currentIndex - 1),
      onNext: () => go(currentIndex + 1),
      onReset: () => go(0),
      step: currentIndex,
      total: steps.length,
      disablePrevious: currentIndex === 0,
      disableNext: currentIndex === steps.length - 1,
    },
  };
}

export function Panel({
  title,
  children,
  className = "",
}: {
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-md border bg-muted/35 p-4 ${className}`}>
      {title && (
        <h3 className="mb-3 font-mono text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
          {title}
        </h3>
      )}
      {children}
    </section>
  );
}

export function StatusMessage({
  children,
  tone = "info",
}: {
  children: ReactNode;
  tone?: "info" | "success" | "error" | "progress";
}) {
  const tones = {
    info: "border-border bg-muted/50 text-muted-foreground",
    success: "border-state-done/35 bg-state-done/10 text-state-done",
    error: "border-state-error/35 bg-state-error/10 text-state-error",
    progress:
      "border-state-progress/35 bg-state-progress/10 text-state-progress",
  };
  return (
    <div
      role="status"
      className={`rounded-sm border px-3 py-2.5 text-sm leading-relaxed ${tones[tone]}`}
    >
      {children}
    </div>
  );
}

export function StepControls({
  playing,
  onToggle,
  onPrevious,
  onNext,
  onReset,
  step,
  total,
  disablePrevious,
  disableNext,
}: {
  playing: boolean;
  onToggle: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onReset: () => void;
  step: number;
  total: number;
  disablePrevious?: boolean;
  disableNext?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <ControlButton
        variant="primary"
        onClick={onToggle}
        aria-label={playing ? "Pause animation" : "Play animation"}
      >
        {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
        {playing ? "Pause" : "Play"}
      </ControlButton>
      <ControlButton
        onClick={onPrevious}
        disabled={disablePrevious}
        aria-label="Previous step"
      >
        <ChevronLeft className="size-4" />{" "}
        <span className="hidden sm:inline">Previous</span>
      </ControlButton>
      <ControlButton
        onClick={onNext}
        disabled={disableNext}
        aria-label="Next step"
      >
        <span className="hidden sm:inline">Next</span>{" "}
        <ChevronRight className="size-4" />
      </ControlButton>
      <ControlButton onClick={onReset} aria-label="Reset visualizer">
        <RotateCcw className="size-4" />
      </ControlButton>
      <span className="ml-auto font-mono text-xs text-muted-foreground">
        Step {Math.min(step + 1, total)} / {total}
      </span>
    </div>
  );
}

export function TokenCell({
  children,
  active = false,
  success = false,
  error = false,
  muted = false,
  className = "",
}: {
  children: ReactNode;
  active?: boolean;
  success?: boolean;
  error?: boolean;
  muted?: boolean;
  className?: string;
}) {
  const tone = error
    ? "border-state-error bg-state-error text-primary-foreground"
    : success
      ? "border-state-done bg-state-done text-primary-foreground"
      : active
        ? "border-primary bg-primary text-primary-foreground shadow-sheet"
        : muted
          ? "bg-muted text-muted-foreground opacity-60"
          : "bg-card text-foreground";
  return (
    <span
      className={`inline-grid size-10 shrink-0 place-items-center rounded-sm border font-mono text-sm font-semibold transition-all duration-300 ${tone} ${className}`}
    >
      {children}
    </span>
  );
}
