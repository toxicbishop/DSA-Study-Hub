import { useId, useState } from "react";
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
import { hashTrace, type HashStep } from "./trace-models";
const EMPTY = Array<number | null>(10).fill(null);
const INITIAL = hashTrace(EMPTY, 25, "insert");
export default function HashTableVisualizer() {
  const id = useId();
  const [key, setKey] = useState("25");
  const [steps, setSteps] = useState<HashStep[]>(INITIAL);
  const [error, setError] = useState("");
  const trace = useTrace(steps),
    current = trace.current;
  const occupied = current.table.filter((slot) => slot !== null).length;
  function start(operation: "insert" | "search") {
    if (!key.trim()) {
      setError("Enter a nonnegative whole-number key.");
      return;
    }
    setSteps(hashTrace(current?.table ?? EMPTY, Number(key), operation));
    setError("");
  }
  return (
    <VisualizerLab
      action={error || current.action}
      progress={trace.controls}
      values={{
        Occupied: `${occupied} of ${current.table.length}`,
        "Active index": current.active < 0 ? "None" : current.active,
        "Slot value":
          current.active < 0 ? "—" : (current.table[current.active] ?? "Empty"),
        "Probe path": current.probed.join(" → ") || "None",
      }}
    >
      <div>
        <label htmlFor={id} className={labelClass}>
          Hash key
        </label>
        <div className="flex flex-wrap gap-2">
          <input
            id={id}
            type="number"
            min={0}
            value={key}
            onChange={(e) => setKey(e.target.value)}
            className={`${inputClass} w-28`}
          />
          <ControlButton variant="primary" onClick={() => start("insert")}>
            <Plus className="size-4" />
            Insert key
          </ControlButton>
          <ControlButton onClick={() => start("search")}>
            <Search className="size-4" />
            Search key
          </ControlButton>
          <ControlButton
            title="Clear hash table"
            aria-label="Clear hash table"
            onClick={() => {
              setSteps([
                {
                  table: [...EMPTY],
                  active: -1,
                  probed: [],
                  action: "Clear all ten slots.",
                },
              ]);
              setError("");
            }}
          >
            <RotateCcw className="size-4" />
          </ControlButton>
        </div>
      </div>
      <StepControls {...trace.controls} />
      <div
        className="grid grid-cols-5 gap-3 sm:gap-4"
        aria-label="Hash table slots"
      >
        {(current?.table ?? EMPTY).map((value, index) => (
          <div key={index} className="min-w-0 text-center">
            <span className="mb-2 block font-mono text-xs text-muted-foreground">
              [{index}]
            </span>
            <TokenCell
              active={current?.active === index}
              success={Boolean(current?.done && current.active === index)}
              muted={Boolean(
                current?.probed.includes(index) && current.active !== index,
              )}
              className="h-14 w-full min-w-0 text-xs"
            >
              {value ?? "∅"}
            </TokenCell>
          </div>
        ))}
      </div>
      <dl className="grid grid-cols-2 gap-3 border-t pt-4 font-mono text-xs text-muted-foreground">
        <div>
          <dt>Occupancy</dt>
          <dd className="mt-1 text-foreground">
            {occupied} / {current.table.length}
          </dd>
        </div>
        <div>
          <dt>Probe path</dt>
          <dd className="mt-1 break-words text-foreground">
            {current?.probed.join(" → ") || "∅"}
          </dd>
        </div>
      </dl>
      <StatusMessage
        tone={
          error || current?.error
            ? "error"
            : current?.done
              ? "success"
              : "progress"
        }
      >
        {error || current?.action}
      </StatusMessage>
    </VisualizerLab>
  );
}
