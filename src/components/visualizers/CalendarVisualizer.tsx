import { useEffect, useId, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Check, Pencil, RotateCcw, Trash2 } from "lucide-react";
import {
  ControlButton,
  inputClass,
  labelClass,
  StatusMessage,
  StepControls,
  VisualizerLab,
  useTrace,
} from "./shared";
const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
const INITIAL = [
  "Read array data structures",
  "Implement a singly linked list",
  "Solve stack problems",
  "Study circular queues",
  "Trace Tower of Hanoi",
  "Build a binary search tree",
  "Revise BFS and DFS",
].map((activity, index) => ({
  day: DAYS[index] ?? "",
  date: index + 1,
  activity,
}));
export default function CalendarVisualizer() {
  const id = useId();
  const [days, setDays] = useState(INITIAL);
  const [editing, setEditing] = useState<number | null>(null);
  const [date, setDate] = useState("1");
  const [activity, setActivity] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const editButton = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (editing !== null) document.getElementById(`${id}-date`)?.focus();
    else editButton.current?.focus();
  }, [editing, id]);
  const steps = useMemo(
    () => [
      {
        index: -1,
        operation: "Initialize calendar",
        action: "Allocate an array of seven Day structures.",
      },
      ...days.map((day, index) => ({
        index,
        operation: "Read record",
        action: `Read calendar[${index}]: ${day.day}, date ${day.date}, activity '${day.activity}'.`,
      })),
      {
        index: -1,
        operation: "Traversal complete",
        action: "All seven records visited. Calendar traversal complete.",
      },
    ],
    [days],
  );
  const trace = useTrace(steps);
  const current = trace.current;
  function edit(index: number) {
    const day = days[index];
    if (!day) return;
    setEditing(index);
    setDate(String(day.date));
    setActivity(day.activity);
    setMessage(`Read calendar[${index}] into the edit form.`);
    setError(false);
  }
  function save() {
    if (editing === null) return;
    if (
      !Number.isInteger(Number(date)) ||
      Number(date) < 1 ||
      Number(date) > 31 ||
      !activity.trim()
    ) {
      setError(true);
      setMessage("Enter a date from 1 to 31 and a nonempty activity.");
      return;
    }
    setDays((values) =>
      values.map((day, index) =>
        index === editing
          ? { ...day, date: Number(date), activity: activity.trim() }
          : day,
      ),
    );
    setMessage(
      `Write date ${date} and activity '${activity.trim()}' to calendar[${editing}].`,
    );
    setError(false);
    setEditing(null);
    toast.success(`${DAYS[editing]} updated`, {
      description: "Saved for this lab session only.",
    });
  }
  return (
    <VisualizerLab
      action={message || current.action}
      progress={trace.controls}
      values={{
        ...(!message && { Operation: current.operation }),
        "Array size": days.length,
        "Selected day": days[current.index]?.day ?? "None",
        Editing: editing === null ? "No" : DAYS[editing],
      }}
    >
      <StepControls
        {...trace.controls}
        onNext={() => {
          setMessage("");
          trace.controls.onNext();
        }}
        onPrevious={() => {
          setMessage("");
          trace.controls.onPrevious();
        }}
        onToggle={() => {
          setMessage("");
          trace.controls.onToggle();
        }}
        onReset={() => {
          setMessage("");
          trace.controls.onReset();
        }}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        {days.map((day, index) => (
          <article
            key={day.day}
            className={`min-w-0 rounded-md border p-4 transition-colors ${current?.index === index ? "border-primary bg-accent" : "bg-background"}`}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-semibold">{day.day}</h3>
              <span className="font-mono text-xs text-muted-foreground">
                [{index}] · {day.date}
              </span>
            </div>
            <p className="mt-2 min-h-12 break-words text-sm text-muted-foreground">
              {day.activity}
            </p>
            <div className="mt-3 flex justify-end gap-2">
              <ControlButton
                title={`Edit ${day.day}`}
                aria-label={`Edit ${day.day}`}
                onClick={(event) => {
                  editButton.current = event.currentTarget;
                  edit(index);
                }}
              >
                <Pencil className="size-4" />
              </ControlButton>
              <ControlButton
                title={`Clear ${day.day}`}
                aria-label={`Clear ${day.day}`}
                onClick={() => {
                  setDays((values) =>
                    values.map((item, i) =>
                      i === index
                        ? { ...item, activity: "No activity scheduled" }
                        : item,
                    ),
                  );
                  setMessage(`Clear the activity field of calendar[${index}].`);
                  setError(false);
                  if (editing === index) setEditing(null);
                }}
              >
                <Trash2 className="size-4" />
              </ControlButton>
            </div>
          </article>
        ))}
      </div>
      {editing !== null && (
        <form
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              setEditing(null);
              setMessage("Edit cancelled; no record changed.");
              setError(false);
            }
          }}
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
          className="space-y-3 border-t pt-4"
        >
          <h3 className="font-display font-medium">Edit {DAYS[editing]}</h3>
          <div className="grid gap-3 sm:grid-cols-[6rem_1fr]">
            <div>
              <label htmlFor={`${id}-date`} className={labelClass}>
                Date
              </label>
              <input
                id={`${id}-date`}
                type="number"
                min={1}
                max={31}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={`${inputClass} w-full`}
              />
            </div>
            <div>
              <label htmlFor={`${id}-activity`} className={labelClass}>
                Activity
              </label>
              <input
                id={`${id}-activity`}
                maxLength={120}
                value={activity}
                onChange={(e) => setActivity(e.target.value)}
                className={`${inputClass} w-full`}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <ControlButton type="submit" variant="primary">
              <Check className="size-4" />
              Save day
            </ControlButton>
            <ControlButton
              onClick={() => {
                setEditing(null);
                setMessage("Edit cancelled; no record changed.");
                setError(false);
              }}
            >
              Cancel
            </ControlButton>
          </div>
        </form>
      )}
      <ControlButton
        onClick={() => {
          setDays(INITIAL);
          setEditing(null);
          setMessage("Restore the original seven records.");
          setError(false);
        }}
      >
        <RotateCcw className="size-4" />
        Restore week
      </ControlButton>
      <StatusMessage tone={error ? "error" : "info"}>
        {message || current?.action}
      </StatusMessage>
    </VisualizerLab>
  );
}
