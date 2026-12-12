import { useId, useMemo, useState } from "react";
import { Check, Minus, RotateCcw } from "lucide-react";
import { Button } from "../Button";
import {
  ControlButton,
  inputClass,
  labelClass,
  StatusMessage,
  StepControls,
  TokenCell,
  VisualizerLab,
  useTrace,
} from "./shared";
import { DEFAULT_EDGES, GRAPH_LABELS, graphTrace } from "./tree-graph-models";
const POSITIONS: Record<string, { x: number; y: number }> = {
  A: { x: 55, y: 150 },
  B: { x: 205, y: 65 },
  C: { x: 205, y: 235 },
  D: { x: 365, y: 55 },
  E: { x: 365, y: 145 },
  F: { x: 500, y: 235 },
};
export default function GraphVisualizer() {
  const id = useId();
  const [edges, setEdges] = useState(DEFAULT_EDGES);
  const [start, setStart] = useState("A");
  const [mode, setMode] = useState<"bfs" | "dfs">("bfs");
  const steps = useMemo(
    () => graphTrace(edges, start, mode),
    [edges, start, mode],
  );
  const trace = useTrace(steps),
    current = trace.current;
  function toggle(from: string, to: string) {
    setEdges((values) =>
      values.some(([f, t]) => f === from && t === to)
        ? values.filter(([f, t]) => f !== from || t !== to)
        : [...values, [from, to]],
    );
  }
  return (
    <VisualizerLab
      action={current.action}
      progress={trace.controls}
      values={{
        Traversal: mode.toUpperCase(),
        "Start vertex": start,
        "Active vertex": current.active ?? "None",
        [mode === "bfs" ? "Distance" : "Depth"]: current.active
          ? current.depth
          : "—",
        Visited: current.visited.join(" → ") || "None",
      }}
    >
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor={`${id}-start`} className={labelClass}>
            Starting vertex
          </label>
          <select
            id={`${id}-start`}
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className={inputClass}
          >
            {GRAPH_LABELS.map((label) => (
              <option key={label}>{label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-mode`} className={labelClass}>
            Algorithm
          </label>
          <select
            id={`${id}-mode`}
            value={mode}
            onChange={(e) => setMode(e.target.value as typeof mode)}
            className={inputClass}
          >
            <option value="bfs">Breadth-first search</option>
            <option value="dfs">Depth-first search</option>
          </select>
        </div>
        <ControlButton
          title="Restore graph"
          aria-label="Restore graph"
          onClick={() => setEdges([...DEFAULT_EDGES])}
        >
          <RotateCcw className="size-4" />
        </ControlButton>
      </div>
      <StepControls {...trace.controls} />
      <svg
        role="img"
        aria-label={`Directed graph. Edges: ${edges.map(([from, to]) => `${from} to ${to}`).join(", ")}. Active ${current?.active ?? "none"}.`}
        viewBox="0 0 560 300"
        className="w-full rounded-sm bg-muted/30"
      >
        <defs>
          <marker
            id={`${id}-arrow`}
            markerWidth="8"
            markerHeight="8"
            refX="7"
            refY="4"
            orient="auto"
          >
            <path d="M0,0 L8,4 L0,8 Z" className="fill-muted-foreground" />
          </marker>
        </defs>
        {edges.map(([from, to]) => {
          const a = POSITIONS[from],
            b = POSITIONS[to];
          if (!a || !b) return null;
          const dx = b.x - a.x,
            dy = b.y - a.y,
            length = Math.hypot(dx, dy);
          if (!length) return null;
          return (
            <line
              key={`${from}-${to}`}
              x1={a.x + (dx / length) * 26}
              y1={a.y + (dy / length) * 26}
              x2={b.x - (dx / length) * 30}
              y2={b.y - (dy / length) * 30}
              className="stroke-muted-foreground"
              strokeWidth="1.5"
              markerEnd={`url(#${id}-arrow)`}
            />
          );
        })}
        {GRAPH_LABELS.map((label) => {
          const point = POSITIONS[label];
          if (!point) return null;
          return (
            <g key={label}>
              <circle
                cx={point.x}
                cy={point.y}
                r="24"
                className={
                  current?.active === label
                    ? "fill-primary stroke-primary"
                    : current?.visited.includes(label)
                      ? "fill-accent stroke-primary"
                      : "fill-background stroke-border"
                }
                strokeWidth="2"
              />
              <text
                x={point.x}
                y={point.y + 5}
                textAnchor="middle"
                className={`${current?.active === label ? "fill-primary-foreground" : "fill-foreground"} font-mono text-sm`}
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>
      <div
        className="flex min-h-10 flex-wrap gap-2"
        aria-label="Traversal order"
      >
        {current?.visited.map((label) => (
          <TokenCell key={label} active={current.active === label}>
            {label}
          </TokenCell>
        ))}
      </div>
      <div>
        <h3 className={labelClass}>Directed adjacency matrix · row → column</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[22rem] table-fixed font-mono text-xs">
            <thead>
              <tr>
                <th className="w-8" />
                <>
                  {GRAPH_LABELS.map((label) => (
                    <th key={label} className="py-2 text-muted-foreground">
                      {label}
                    </th>
                  ))}
                </>
              </tr>
            </thead>
            <tbody>
              {GRAPH_LABELS.map((from) => (
                <tr key={from}>
                  <th className="text-muted-foreground">{from}</th>
                  {GRAPH_LABELS.map((to) => {
                    const connected = edges.some(
                      ([f, t]) => f === from && t === to,
                    );
                    return (
                      <td key={to} className="p-1 text-center">
                        <Button
                          title={`${from} → ${to}`}
                          aria-label={`Edge ${from} to ${to}`}
                          aria-pressed={connected}
                          size="icon"
                          variant={connected ? "default" : "outline"}
                          disabled={from === to}
                          className="size-8"
                          onClick={() => toggle(from, to)}
                        >
                          {connected ? (
                            <Check className="size-3" />
                          ) : (
                            <Minus className="size-3" />
                          )}
                        </Button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <StatusMessage tone={current?.done ? "success" : "progress"}>
        {current?.action}
      </StatusMessage>
    </VisualizerLab>
  );
}
