import { useId, useMemo, useState } from "react";
import { Plus, RotateCcw, Search } from "lucide-react";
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
import { treeLayout, treeTrace, type TreeStep } from "./tree-graph-models";
const INITIAL = [50, 30, 70, 20, 40, 60, 80];
export default function BSTVisualizer() {
  const id = useId();
  const [values, setValues] = useState(INITIAL);
  const [input, setInput] = useState("45");
  const [mode, setMode] = useState<"inorder" | "preorder" | "postorder">(
    "inorder",
  );
  const [steps, setSteps] = useState<TreeStep[]>(() =>
    treeTrace(INITIAL, "inorder"),
  );
  const [pending, setPending] = useState<number | null>(null);
  const [error, setError] = useState("");
  const trace = useTrace(steps),
    current = trace.current;
  const displayed =
    current?.done && pending !== null && !values.includes(pending)
      ? [...values, pending]
      : values;
  const nodes = useMemo(() => treeLayout(displayed), [displayed]);
  const height = Math.max(300, ...nodes.map((node) => node.y + 45));
  function start(operation: "search" | "insert") {
    if (
      !input.trim() ||
      !Number.isSafeInteger(Number(input)) ||
      Math.abs(Number(input)) > 999
    ) {
      setError("Enter a whole number from -999 to 999.");
      return;
    }
    const base =
      pending !== null && current?.done && !values.includes(pending)
        ? [...values, pending]
        : values;
    if (
      operation === "insert" &&
      base.length >= 12 &&
      !base.includes(Number(input))
    ) {
      setError(
        "Display limit reached: restore the tree before inserting more values.",
      );
      return;
    }
    setValues(base);
    setPending(operation === "insert" ? Number(input) : null);
    setSteps(treeTrace(base, operation, Number(input)));
    setError("");
  }
  function traversal(nextMode: typeof mode) {
    const base = displayed;
    setValues(base);
    setPending(null);
    setMode(nextMode);
    setSteps(treeTrace(base, nextMode));
    setError("");
  }
  return (
    <VisualizerLab
      action={error || current.action}
      progress={trace.controls}
      values={{
        Nodes: nodes.length,
        Root: displayed[0] ?? "None",
        "Active node": current.active ?? "None",
        Visited: current.visited.join(" → ") || "None",
      }}
    >
      <div>
        <label htmlFor={id} className={labelClass}>
          Tree value
        </label>
        <div className="flex flex-wrap gap-2">
          <input
            id={id}
            type="number"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className={`${inputClass} w-28`}
          />
          <ControlButton variant="primary" onClick={() => start("insert")}>
            <Plus className="size-4" />
            Insert
          </ControlButton>
          <ControlButton onClick={() => start("search")}>
            <Search className="size-4" />
            Search
          </ControlButton>
          <ControlButton
            title="Restore tree"
            aria-label="Restore tree"
            onClick={() => {
              setValues(INITIAL);
              setPending(null);
              setSteps(treeTrace(INITIAL, mode));
              setError("");
            }}
          >
            <RotateCcw className="size-4" />
          </ControlButton>
        </div>
      </div>
      <div>
        <label htmlFor={`${id}-order`} className={labelClass}>
          Traversal order
        </label>
        <select
          id={`${id}-order`}
          value={mode}
          onChange={(e) => traversal(e.target.value as typeof mode)}
          className={`${inputClass} w-full sm:w-auto`}
        >
          <option value="inorder">Inorder · left, root, right</option>
          <option value="preorder">Preorder · root, left, right</option>
          <option value="postorder">Postorder · left, right, root</option>
        </select>
        <ControlButton
          className="mt-2 sm:ml-2 sm:mt-0"
          onClick={() => traversal(mode)}
        >
          Traverse
        </ControlButton>
      </div>
      <StepControls {...trace.controls} />
      <svg
        role="img"
        aria-label={`Binary search tree values ${displayed.join(", ")}. Active node ${current?.active ?? "none"}.`}
        viewBox={`0 0 640 ${height}`}
        className="w-full rounded-sm bg-muted/30"
      >
        {nodes.map((node) => {
          const parent = nodes.find((n) => n.value === node.parent);
          return parent ? (
            <line
              key={`edge-${node.value}`}
              x1={parent.x}
              y1={parent.y}
              x2={node.x}
              y2={node.y}
              className="stroke-border"
              strokeWidth="2"
            />
          ) : null;
        })}
        {nodes.map((node) => (
          <g key={node.value}>
            <circle
              cx={node.x}
              cy={node.y}
              r="23"
              className={
                current?.active === node.value
                  ? "fill-primary stroke-primary"
                  : current?.visited.includes(node.value)
                    ? "fill-accent stroke-primary"
                    : "fill-background stroke-border"
              }
              strokeWidth="2"
            />
            <text
              x={node.x}
              y={node.y + 5}
              textAnchor="middle"
              className={`${current?.active === node.value ? "fill-primary-foreground" : "fill-foreground"} font-mono text-sm`}
            >
              {node.value}
            </text>
          </g>
        ))}
      </svg>
      <div
        className="flex min-h-10 flex-wrap gap-2"
        aria-label="Visited values"
      >
        {current?.visited.map((value) => (
          <TokenCell key={value} active={current.active === value}>
            {value}
          </TokenCell>
        ))}
      </div>
      <StatusMessage
        tone={error ? "error" : current?.done ? "success" : "progress"}
      >
        {error || current?.action}
      </StatusMessage>
    </VisualizerLab>
  );
}
