import { Fragment, useId, useMemo, useState } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  Minus,
  Plus,
  RotateCcw,
} from "lucide-react";
import {
  ControlButton,
  inputClass,
  labelClass,
  StatusMessage,
  StepControls,
  VisualizerLab,
  useTrace,
} from "./shared";
export type Student = { id: number; usn: string; name: string; branch: string };
const INITIAL: Student[] = [
  { id: 1, usn: "1RV21CS001", name: "Alice", branch: "CSE" },
  { id: 2, usn: "1RV21CS002", name: "Bob", branch: "ISE" },
  { id: 3, usn: "1RV21CS003", name: "Charlie", branch: "ECE" },
];
export default function LinkedListVisualizer({
  initialIsDLL = false,
}: {
  initialIsDLL?: boolean;
}) {
  const id = useId();
  const [nodes, setNodes] = useState(INITIAL);
  const [nextId, setNextId] = useState(4);
  const [usn, setUsn] = useState("1RV21CS004");
  const [name, setName] = useState("Diana");
  const [branch, setBranch] = useState("CSE");
  const [direction, setDirection] = useState("forward");
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const steps = useMemo(() => {
    const ordered = direction === "backward" ? [...nodes].reverse() : nodes;
    return [
      {
        active: -1,
        action: `Start at ${direction === "backward" ? "tail" : "head"}.`,
      },
      ...ordered.map((node) => ({
        active: node.id,
        action: `Read ${node.name} (${node.usn}); follow ${direction === "backward" ? "prev" : "next"}.`,
      })),
      { active: -1, action: `Reached NULL. Traversed ${nodes.length} nodes.` },
    ];
  }, [nodes, direction]);
  const trace = useTrace(steps),
    current = trace.current;
  function insert(at: "front" | "end") {
    if (
      !usn.trim() ||
      !name.trim() ||
      !branch.trim() ||
      nodes.some((n) => n.usn === usn.trim()) ||
      nodes.length >= 12
    ) {
      setMessage(
        nodes.length >= 12
          ? "Display limit reached: remove a node before adding another."
          : "Enter a unique student ID, name, and branch.",
      );
      setError(true);
      return;
    }
    const node = {
      id: nextId,
      usn: usn.trim(),
      name: name.trim(),
      branch: branch.trim(),
    };
    setNodes((values) =>
      at === "front" ? [node, ...values] : [...values, node],
    );
    setNextId((v) => v + 1);
    setMessage(
      `Allocate node ${node.id} for ${node.name}. ${at === "front" ? `Set next = ${nodes[0]?.id ?? "NULL"}; update head.` : `Link old tail to ${node.id}; set next = NULL.`}${initialIsDLL ? " Update both next and prev links." : ""}`,
    );
    setError(false);
  }
  function remove(at: "front" | "end") {
    const node = at === "front" ? nodes[0] : nodes.at(-1);
    if (!node) {
      setMessage("List underflow: no node to delete.");
      setError(true);
      return;
    }
    setNodes((values) =>
      at === "front" ? values.slice(1) : values.slice(0, -1),
    );
    setMessage(
      `Unlink and free node ${node.id} (${node.name}) at the ${at}.${initialIsDLL ? " Update both adjacent pointers." : " Update the next pointer."}`,
    );
    setError(false);
  }
  const clearMessage = () => {
    setMessage("");
    setError(false);
  };
  return (
    <VisualizerLab
      action={message || current.action}
      progress={trace.controls}
      values={{
        Nodes: nodes.length,
        Head: nodes[0]?.name ?? "None",
        Tail: nodes.at(-1)?.name ?? "None",
        Direction: direction === "backward" ? "Backward" : "Forward",
        "Active node":
          nodes.find((node) => node.id === current.active)?.name ?? "None",
      }}
    >
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Student ID", suffix: "usn", value: usn, set: setUsn },
          { label: "Student name", suffix: "name", value: name, set: setName },
          { label: "Branch", suffix: "branch", value: branch, set: setBranch },
        ].map((field) => (
          <div key={field.suffix}>
            <label htmlFor={`${id}-${field.suffix}`} className={labelClass}>
              {field.label}
            </label>
            <input
              id={`${id}-${field.suffix}`}
              maxLength={24}
              value={field.value}
              onChange={(e) => field.set(e.target.value)}
              className={`${inputClass} w-full`}
            />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <ControlButton variant="primary" onClick={() => insert("front")}>
          <Plus className="size-4" />
          Insert front
        </ControlButton>
        <ControlButton onClick={() => insert("end")}>
          <Plus className="size-4" />
          Insert end
        </ControlButton>
        <ControlButton onClick={() => remove("front")}>
          <Minus className="size-4" />
          Delete front
        </ControlButton>
        <ControlButton onClick={() => remove("end")}>
          <Minus className="size-4" />
          Delete end
        </ControlButton>
        <ControlButton
          title="Restore list"
          aria-label="Restore list"
          onClick={() => {
            setNodes(INITIAL);
            setNextId(4);
            setMessage("Restore the original three nodes.");
            setError(false);
          }}
        >
          <RotateCcw className="size-4" />
        </ControlButton>
      </div>
      {initialIsDLL && (
        <div>
          <label htmlFor={`${id}-direction`} className={labelClass}>
            Traversal direction
          </label>
          <select
            id={`${id}-direction`}
            value={direction}
            onChange={(e) => {
              setDirection(e.target.value);
              clearMessage();
            }}
            className={inputClass}
          >
            <option value="forward">Forward · head → next</option>
            <option value="backward">Backward · tail → prev</option>
          </select>
        </div>
      )}
      <StepControls
        {...trace.controls}
        onNext={() => {
          clearMessage();
          trace.controls.onNext();
        }}
        onPrevious={() => {
          clearMessage();
          trace.controls.onPrevious();
        }}
        onToggle={() => {
          clearMessage();
          trace.controls.onToggle();
        }}
        onReset={() => {
          clearMessage();
          trace.controls.onReset();
        }}
      />
      <div className="overflow-x-auto pb-3" aria-label="Linked list nodes">
        <div className="flex min-w-max items-center gap-2">
          {nodes.map((node, index) => (
            <Fragment key={node.id}>
              <article
                className={`w-40 rounded-sm border transition-colors ${current?.active === node.id ? "border-primary bg-accent" : "bg-background"}`}
              >
                <div className="flex justify-between border-b px-3 py-2 font-mono text-[10px] text-muted-foreground">
                  <span>Node {node.id}</span>
                  <span>
                    {index === 0
                      ? "HEAD"
                      : index === nodes.length - 1
                        ? "TAIL"
                        : ""}
                  </span>
                </div>
                <div className="space-y-1 p-3">
                  <p className="font-display font-semibold">{node.name}</p>
                  <p className="break-all font-mono text-xs">{node.usn}</p>
                  <p className="text-xs text-muted-foreground">{node.branch}</p>
                </div>
                <div className="border-t px-3 py-2 font-mono text-[10px] text-muted-foreground">
                  {initialIsDLL && (
                    <div>prev → {nodes[index - 1]?.id ?? "NULL"}</div>
                  )}
                  <div>next → {nodes[index + 1]?.id ?? "NULL"}</div>
                </div>
              </article>
              {initialIsDLL ? (
                <ArrowLeftRight className="size-5 text-primary" />
              ) : (
                <ArrowRight className="size-5 text-primary" />
              )}
            </Fragment>
          ))}
          <span className="font-mono text-xs text-muted-foreground">NULL</span>
        </div>
      </div>
      <StatusMessage tone={error ? "error" : "progress"}>
        {message || current?.action}
      </StatusMessage>
    </VisualizerLab>
  );
}
