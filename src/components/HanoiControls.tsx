import { useEffect, type ButtonHTMLAttributes, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
export type StepContext = { program: string; step: string; state: string };

export type VisualizerProps = {
  program: string;
  onContext: (context: StepContext) => void;
};

/** Keeps the study helper synchronized with the exact step and values on screen. */
export function useStudyContext(
  program: string,
  onContext: (context: StepContext) => void,
  step: string,
  state: string,
) {
  useEffect(() => {
    onContext({ program, step: step || "Ready", state });
  }, [onContext, program, step, state]);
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
    primary: "border-primary bg-primary text-primary-foreground hover:bg-primary/90",
    secondary: "bg-card text-foreground hover:bg-muted",
    danger: "bg-card text-state-error hover:bg-state-error/10",
  };
  return (
    <button
      type={type}
      className={`inline-flex h-9 min-h-9 whitespace-nowrap shadow-sm focus-visible:ring-1 focus-visible:ring-ring items-center justify-center gap-1.5 rounded-sm border px-3 py-2 text-sm font-medium transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:pointer-events-none disabled:opacity-40 ${variants[variant]} ${className}`}
      {...props}
    />
  );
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
    progress: "border-state-progress/35 bg-state-progress/10 text-state-progress",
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
      <ControlButton onClick={onPrevious} disabled={disablePrevious} aria-label="Previous step">
        <ChevronLeft className="size-4" /> <span className="hidden sm:inline">Previous</span>
      </ControlButton>
      <ControlButton onClick={onNext} disabled={disableNext} aria-label="Next step">
        <span className="hidden sm:inline">Next</span> <ChevronRight className="size-4" />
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
