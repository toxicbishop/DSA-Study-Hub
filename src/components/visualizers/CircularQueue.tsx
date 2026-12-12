import { useId, useState } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import {
  ControlButton,
  inputClass,
  labelClass,
  Panel,
  StatusMessage,
  VisualizerLab,
} from "./shared";
import { emptyQueue, queueOperation, type QueueState } from "./trace-models";
export default function CircularQueue() {
  const id = useId();
  const [state, setState] = useState<QueueState>(emptyQueue);
  const [value, setValue] = useState("A");
  const [message, setMessage] = useState(
    "Initialize five empty slots; front = rear = -1.",
  );
  const [error, setError] = useState(false);
  function operate(operation: "enqueue" | "dequeue") {
    const next = queueOperation(state, operation, value);
    setState(next);
    setMessage(next.action);
    setError(!!next.error);
  }
  const order = Array.from(
    { length: state.count },
    (_, index) => state.slots[(state.front + index) % 5] ?? "",
  );
  return (
    <VisualizerLab
      action={message}
      values={{
        Occupied: `${state.count} of ${state.slots.length}`,
        "Front index": state.front < 0 ? "None" : state.front,
        "Rear index": state.rear < 0 ? "None" : state.rear,
        "Dequeue order": order.join(" → ") || "Empty",
      }}
    >
      <div>
        <label htmlFor={id} className={labelClass}>
          Queue value
        </label>
        <div className="flex flex-wrap gap-2">
          <input
            id={id}
            value={value}
            maxLength={8}
            onChange={(e) => setValue(e.target.value)}
            className={`${inputClass} w-28`}
          />
          <ControlButton variant="primary" onClick={() => operate("enqueue")}>
            <Plus className="size-4" />
            Enqueue
          </ControlButton>
          <ControlButton onClick={() => operate("dequeue")}>
            <Minus className="size-4" />
            Dequeue
          </ControlButton>
          <ControlButton
            title="Reset queue"
            aria-label="Reset queue"
            onClick={() => {
              setState(emptyQueue());
              setMessage("Reset queue; all slots empty and both pointers -1.");
              setError(false);
            }}
          >
            <RotateCcw className="size-4" />
          </ControlButton>
        </div>
      </div>
      <Panel title="Circular buffer · five slots">
        <svg
          role="img"
          aria-label={`Queue slots: ${state.slots.map((v, i) => `${i}=${v ?? "empty"}`).join(", ")}. Front ${state.front}, rear ${state.rear}.`}
          viewBox="0 0 360 320"
          className="mx-auto w-full max-w-sm"
        >
          <circle
            cx="180"
            cy="155"
            r="95"
            className="fill-none stroke-border"
            strokeWidth="2"
            strokeDasharray="5 5"
          />
          <text
            x="180"
            y="151"
            textAnchor="middle"
            className="fill-foreground font-mono text-xl"
          >
            {state.count} / 5
          </text>
          <text
            x="180"
            y="174"
            textAnchor="middle"
            className="fill-muted-foreground font-mono text-xs"
          >
            occupied
          </text>
          {state.slots.map((item, index) => {
            const angle = ((index * 72 - 90) * Math.PI) / 180,
              x = 180 + Math.cos(angle) * 100,
              y = 155 + Math.sin(angle) * 100;
            return (
              <g key={index}>
                <rect
                  x={x - 32}
                  y={y - 22}
                  width="64"
                  height="44"
                  rx="4"
                  className={
                    item === null
                      ? "fill-background stroke-border"
                      : "fill-accent stroke-primary"
                  }
                  strokeWidth="2"
                />
                <text
                  x={x}
                  y={y + 5}
                  textAnchor="middle"
                  className="fill-foreground font-mono text-sm"
                >
                  {item === null
                    ? "∅"
                    : item.length > 5
                      ? `${item.slice(0, 4)}…`
                      : item}
                </text>
                <text
                  x={x}
                  y={y + 38}
                  textAnchor="middle"
                  className="fill-muted-foreground font-mono text-[10px]"
                >
                  [{index}]{state.front === index ? " FRONT" : ""}
                  {state.rear === index ? " REAR" : ""}
                </text>
              </g>
            );
          })}
        </svg>
      </Panel>
      <div className="flex flex-wrap justify-between gap-3 font-mono text-xs text-muted-foreground">
        <span>Front: {state.front}</span>
        <span>Rear: {state.rear}</span>
        <span>Dequeue order: {order.join(" → ") || "∅"}</span>
      </div>
      <StatusMessage tone={error ? "error" : "progress"}>
        {message}
      </StatusMessage>
    </VisualizerLab>
  );
}
