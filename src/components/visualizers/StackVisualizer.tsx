import { useId, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, RotateCcw } from "lucide-react";
import {
  Root as Tabs,
  List as TabsList,
  Trigger as TabsTrigger,
  Content as TabsContent,
} from "@radix-ui/react-tabs";
import { Button } from "../Button";
import {
  ControlButton,
  inputClass,
  labelClass,
  Panel,
  StatusMessage,
  StepControls,
  TokenCell,
  VisualizerLab,
  useTrace,
} from "./shared";
import { palindromeTrace } from "./trace-models";
export default function StackVisualizer() {
  const id = useId();
  const [mode, setMode] = useState<"operations" | "palindrome">("operations");
  const [stack, setStack] = useState<string[]>([]);
  const [value, setValue] = useState("A");
  const [word, setWord] = useState("MADAM");
  const [message, setMessage] = useState(
    "Initialize an empty stack with capacity 5.",
  );
  const [error, setError] = useState(false);
  const steps = useMemo(() => palindromeTrace(word), [word]);
  const trace = useTrace(steps),
    current = trace.current;
  const visible = mode === "operations" ? stack : (current?.stack ?? []);
  function push() {
    if (!value.trim() || stack.length >= 5) {
      setMessage(
        stack.length >= 5
          ? "Stack overflow: capacity is 5."
          : "Enter a value to push.",
      );
      setError(true);
      return;
    }
    setStack((values) => [...values, value.trim()]);
    setMessage(
      `Push '${value.trim()}' at index ${stack.length}. Top becomes ${stack.length}.`,
    );
    setError(false);
  }
  function pop() {
    if (!stack.length) {
      setMessage("Stack underflow: no item to pop.");
      setError(true);
      return;
    }
    setMessage(`Pop '${stack.at(-1)}'. Top becomes ${stack.length - 2}.`);
    setStack((values) => values.slice(0, -1));
    setError(false);
  }
  return (
    <VisualizerLab
      action={mode === "operations" ? message : current.action}
      progress={mode === "palindrome" ? trace.controls : undefined}
      values={{
        Size: mode === "operations" ? `${visible.length} of 5` : visible.length,
        "Top index": visible.length ? visible.length - 1 : "None",
        "Top value": visible.at(-1) ?? "Empty",
        ...(mode === "palindrome" && {
          Word: word || "Empty",
          Reversed: current.reversed || "Empty",
        }),
      }}
    >
      <Tabs
        value={mode}
        onValueChange={(value) => {
          setMode(value as typeof mode);
          trace.controls.onReset();
        }}
      >
        <TabsList aria-label="Stack mode" className="flex gap-2 mb-4">
          {(["operations", "palindrome"] as const).map((name) => (
            <TabsTrigger key={name} value={name} asChild>
              <Button
                className="capitalize"
                variant={mode === name ? "default" : "outline"}
              >
                {name}
              </Button>
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value={mode}>
          {mode === "operations" ? (
            <>
              <label htmlFor={`${id}-value`} className={labelClass}>
                Stack value
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  id={`${id}-value`}
                  value={value}
                  maxLength={8}
                  onChange={(e) => setValue(e.target.value)}
                  className={`${inputClass} w-28`}
                />
                <ControlButton variant="primary" onClick={push}>
                  <ArrowUp className="size-4" />
                  Push
                </ControlButton>
                <ControlButton onClick={pop}>
                  <ArrowDown className="size-4" />
                  Pop
                </ControlButton>
                <ControlButton
                  title="Reset stack"
                  aria-label="Reset stack"
                  onClick={() => {
                    setStack([]);
                    setMessage("Reset the stack; top = -1.");
                    setError(false);
                  }}
                >
                  <RotateCcw className="size-4" />
                </ControlButton>
              </div>
            </>
          ) : (
            <>
              <label htmlFor={`${id}-word`} className={labelClass}>
                Palindrome word
              </label>
              <input
                id={`${id}-word`}
                value={word}
                maxLength={16}
                onChange={(e) => setWord(e.target.value)}
                className={`${inputClass} w-full`}
              />
              <StepControls {...trace.controls} />
            </>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Panel title={`Stack · top = ${visible.length - 1}`}>
              <div className="mx-auto flex min-h-60 w-44 flex-col-reverse justify-start gap-1 border-x-2 border-b-2 p-2">
                {visible.map((item, index) => (
                  <div
                    key={index}
                    className={`flex min-h-9 items-center justify-between gap-2 rounded-sm border px-3 py-1 font-mono text-sm transition-colors ${index === visible.length - 1 ? "bg-primary text-primary-foreground" : "bg-background"}`}
                  >
                    <span className="break-all">{item}</span>
                    <span className="text-[10px]">
                      {index === visible.length - 1 ? "TOP" : index}
                    </span>
                  </div>
                ))}
              </div>
            </Panel>
            <Panel
              title={mode === "operations" ? "LIFO state" : "Reversed output"}
            >
              {mode === "operations" ? (
                <dl className="space-y-3 font-mono text-sm">
                  <div className="flex justify-between">
                    <dt>Size</dt>
                    <dd>{stack.length} / 5</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Next pop</dt>
                    <dd>{stack.at(-1) ?? "∅"}</dd>
                  </div>
                </dl>
              ) : (
                <>
                  <div className="flex flex-wrap gap-1">
                    {[...word].map((letter, index) => (
                      <TokenCell
                        key={index}
                        active={index === current?.position}
                      >
                        {letter}
                      </TokenCell>
                    ))}
                  </div>
                  <output className="mt-4 block break-all font-mono text-lg">
                    {current?.reversed || "∅"}
                  </output>
                </>
              )}
            </Panel>
          </div>
          <StatusMessage
            tone={
              mode === "operations"
                ? error
                  ? "error"
                  : "info"
                : current?.error
                  ? "error"
                  : current?.done
                    ? "success"
                    : "progress"
            }
          >
            {mode === "operations" ? message : current?.action}
          </StatusMessage>
        </TabsContent>
      </Tabs>
    </VisualizerLab>
  );
}
