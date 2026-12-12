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
  stack: string[];
  output: string;
  index: number;
  action: string;
  error?: boolean;
  done?: boolean;
};

function generate(expression: string): Step[] {
  const tokens = [...expression.replace(/\s/g, "")];
  const stack: string[] = [];
  const steps: Step[] = [];
  let output = "";
  const record = (index: number, action: string, extra: Partial<Step> = {}) =>
    steps.push({ stack: [...stack], output, index, action, ...extra });
  const priority = (token: string) =>
    token === "^"
      ? 3
      : "*/%".includes(token)
        ? 2
        : "+-".includes(token)
          ? 1
          : 0;

  record(-1, "Initialize the operator stack and output.");
  if (!tokens.length) {
    record(-1, "Enter an expression to begin.", { error: true });
    return steps;
  }

  let expectingOperand = true;
  for (const [index, token] of tokens.entries()) {
    if (/^[a-zA-Z0-9]$/.test(token)) {
      if (!expectingOperand) {
        record(index, "Expected an operator between operands.", {
          error: true,
        });
        return steps;
      }
      output += token;
      expectingOperand = false;
      record(index, `Append operand ${token} to output.`);
    } else if (token === "(") {
      if (!expectingOperand) {
        record(index, "Insert an operator before the opening parenthesis.", {
          error: true,
        });
        return steps;
      }
      stack.push(token);
      record(index, "Push the opening parenthesis.");
    } else if (token === ")") {
      if (expectingOperand || !stack.includes("(")) {
        record(index, "Unmatched or empty closing parenthesis.", {
          error: true,
        });
        return steps;
      }
      while (stack.length && stack.at(-1) !== "(") {
        const operator = stack.pop();
        if (operator === undefined) break;
        output += operator;
        record(index, `Pop ${operator} into output.`);
      }
      stack.pop();
      record(index, "Discard the matching opening parenthesis.");
    } else if ("+-*/%^".includes(token)) {
      if (expectingOperand) {
        record(index, `Operator ${token} requires a preceding operand.`, {
          error: true,
        });
        return steps;
      }
      while (stack.length) {
        const top = stack.at(-1);
        if (top === undefined || top === "(" || priority(top) < priority(token))
          break;
        stack.pop();
        output += top;
        record(
          index,
          `Pop ${top}: its precedence is at least that of ${token}.`,
        );
      }
      stack.push(token);
      expectingOperand = true;
      record(index, `Push operator ${token}.`);
    } else {
      record(index, `Unsupported token: ${token}.`, { error: true });
      return steps;
    }
  }

  if (expectingOperand || stack.includes("(")) {
    record(
      tokens.length,
      "Expression is incomplete or has unmatched parentheses.",
      { error: true },
    );
    return steps;
  }
  while (stack.length) {
    const operator = stack.pop();
    if (operator === undefined) break;
    output += operator;
    record(tokens.length, `Input consumed. Pop ${operator} into output.`);
  }
  record(tokens.length, "Conversion complete.", { done: true });
  return steps;
}

export default function InfixPostfixVisualizer() {
  const id = useId();
  const [expression, setExpression] = useState("(A+B)*C-D%E");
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
    const timer = setTimeout(() => setIndex((value) => value + 1), 1000);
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
        "Top operator": current.stack.at(-1) ?? "Empty",
        Postfix: current.output || "Empty",
      }}
    >
      <div>
        <label htmlFor={id} className={labelClass}>
          Infix expression
        </label>
        <input
          id={id}
          className={`${inputClass} w-full`}
          value={expression}
          maxLength={100}
          spellCheck={false}
          onChange={(event) => {
            setExpression(event.target.value);
            setIndex(0);
            setPlaying(false);
          }}
          aria-describedby={`${id}-hint`}
        />
        <p id={`${id}-hint`} className="mt-2 text-xs text-muted-foreground">
          Single-character operands; operators + − * / % ^. Equal precedence is
          evaluated left to right.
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
        <Panel title="Operator stack · bottom → top">
          <div className="flex min-h-10 flex-wrap items-center gap-1.5">
            {current?.stack.map((token, position) => (
              <TokenCell
                key={position}
                active={position === current.stack.length - 1}
              >
                {token}
              </TokenCell>
            ))}
            {!current?.stack.length && (
              <span className="text-sm text-muted-foreground">Empty</span>
            )}
          </div>
        </Panel>
        <Panel title="Postfix output">
          <output className="block min-h-10 break-all font-mono text-lg text-foreground">
            {current?.output || "—"}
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
