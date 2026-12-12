import { useEffect, useId, useMemo, useState } from "react";
import {
  inputClass,
  labelClass,
  Panel,
  StatusMessage,
  StepControls,
  TokenCell,
  VisualizerLab,
} from "./shared";

type Step = {
  stack: number[];
  index: number;
  action: string;
  error?: boolean;
  done?: boolean;
};

function generate(expression: string): Step[] {
  const stack: number[] = [];
  const tokens = [...expression.replace(/\s/g, "")];
  const steps: Step[] = [];
  const record = (index: number, action: string, extra: Partial<Step> = {}) =>
    steps.push({ stack: [...stack], index, action, ...extra });

  record(-1, "Initialize the operand stack.");
  for (const [index, token] of tokens.entries()) {
    if (/^\d$/.test(token)) {
      stack.push(Number(token));
      record(index, `Push operand ${token}.`);
      continue;
    }
    if (!"+-*/%^".includes(token)) {
      record(index, `Unsupported token: ${token}.`, { error: true });
      return steps;
    }
    if (stack.length < 2) {
      record(
        index,
        `Operator ${token} needs two operands; stack contains ${stack.length}.`,
        { error: true },
      );
      return steps;
    }

    const right = stack.pop();
    const left = stack.pop();
    if (left === undefined || right === undefined) return steps;
    if ((token === "/" || token === "%") && right === 0) {
      stack.push(left, right);
      record(index, "Cannot divide or take a remainder by zero.", {
        error: true,
      });
      return steps;
    }
    const result =
      token === "+"
        ? left + right
        : token === "-"
          ? left - right
          : token === "*"
            ? left * right
            : token === "/"
              ? Math.floor(left / right)
              : token === "%"
                ? left % right
                : Math.pow(left, right);

    if (!Number.isFinite(result)) {
      stack.push(left, right);
      record(index, "The calculation exceeds the supported numeric range.", {
        error: true,
      });
      return steps;
    }
    stack.push(result);
    record(
      index,
      `Pop right=${right}, left=${left}. Compute ${left} ${token} ${right} = ${result}; push ${result}.`,
    );
  }

  if (stack.length === 1) {
    record(tokens.length, `Evaluation complete. Result: ${stack[0] ?? 0}.`, {
      done: true,
    });
  } else {
    record(
      tokens.length,
      stack.length
        ? `Invalid expression: ${stack.length} operands remain.`
        : "Enter a postfix expression to begin.",
      { error: true },
    );
  }
  return steps;
}

export default function PostfixEvaluator() {
  const id = useId();
  const [expression, setExpression] = useState("6532^*+5-");
  const steps = useMemo(() => generate(expression), [expression]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const current = steps[index] ?? steps[0];
  const tokens = [...expression.replace(/\s/g, "")];

  useEffect(() => {
    if (!playing) return;
    if (index >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setIndex((value) => value + 1), 1200);
    return () => clearTimeout(timer);
  }, [playing, index, steps.length]);

  const go = (next: number) => {
    setPlaying(false);
    setIndex(Math.max(0, Math.min(steps.length - 1, next)));
  };

  return (
    <VisualizerLab
      action={current.action}
      progress={{ step: index, total: steps.length }}
      values={{
        "Current token": tokens[current.index] ?? "None",
        "Stack size": current.stack.length,
        "Top value": current.stack.at(-1) ?? "Empty",
        Result: current.error
          ? "Invalid"
          : current.done
            ? current.stack[0]
            : "Pending",
      }}
    >
      <div>
        <label htmlFor={id} className={labelClass}>
          Postfix expression
        </label>
        <input
          id={id}
          className={`${inputClass} w-full`}
          value={expression}
          maxLength={100}
          spellCheck={false}
          aria-describedby={`${id}-hint`}
          onChange={(event) => {
            setExpression(event.target.value);
            setIndex(0);
            setPlaying(false);
          }}
        />
        <p id={`${id}-hint`} className="mt-2 text-xs text-muted-foreground">
          Each digit is one operand. Supports + − * / % ^; division rounds down.
        </p>
      </div>
      <StepControls
        playing={playing}
        onToggle={() => {
          if (index === steps.length - 1) setIndex(0);
          setPlaying((value) => !value);
        }}
        onPrevious={() => go(index - 1)}
        onNext={() => go(index + 1)}
        onReset={() => go(0)}
        step={index}
        total={steps.length}
        disablePrevious={index === 0}
        disableNext={index === steps.length - 1}
      />
      <Panel title="Input">
        <div className="flex flex-wrap gap-1.5">
          {tokens.map((token, position) => (
            <TokenCell key={position} active={position === current?.index}>
              {token}
            </TokenCell>
          ))}
          {!tokens.length && (
            <span className="text-sm text-muted-foreground">No input</span>
          )}
        </div>
      </Panel>
      <div className="grid gap-4 sm:grid-cols-2">
        <Panel title="Operand stack · bottom → top">
          <div className="flex min-h-10 flex-wrap items-center gap-1.5">
            {current?.stack.map((value, position) => (
              <TokenCell
                key={position}
                active={position === current.stack.length - 1}
                className="w-auto min-w-10 px-2"
              >
                {value}
              </TokenCell>
            ))}
            {!current?.stack.length && (
              <span className="text-sm text-muted-foreground">Empty</span>
            )}
          </div>
        </Panel>
        <Panel title="Result">
          <output className="block min-h-10 break-all font-mono text-lg text-foreground">
            {current?.done ? String(current.stack[0] ?? "") : "Pending"}
          </output>
        </Panel>
      </div>
      <StatusMessage
        tone={current?.error ? "error" : current?.done ? "success" : "progress"}
      >
        {current?.action ?? "Ready"}
      </StatusMessage>
    </VisualizerLab>
  );
}
