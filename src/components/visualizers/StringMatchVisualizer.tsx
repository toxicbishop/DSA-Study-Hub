import { useId, useMemo, useState } from "react";
import {
  inputClass,
  labelClass,
  Panel,
  StatusMessage,
  StepControls,
  TokenCell,
  VisualizerLab,
  useTrace,
} from "./shared";
import { matchTrace } from "./trace-models";
export default function StringMatchVisualizer() {
  const id = useId();
  const [text, setText] = useState("AABCCAADDEE");
  const [pattern, setPattern] = useState("AAD");
  const [replacement, setReplacement] = useState("XYZ");
  const steps = useMemo(
    () => matchTrace(text, pattern, replacement),
    [text, pattern, replacement],
  );
  const trace = useTrace(steps),
    current = trace.current;
  const outputLength = [...current.output].length;
  return (
    <VisualizerLab
      action={current.action}
      progress={trace.controls}
      values={{
        "Text index": current.textIndex < 0 ? "None" : current.textIndex,
        "Pattern index":
          current.patternIndex < 0 ? "None" : current.patternIndex,
        Replacements: current.replacements,
        Output:
          outputLength > 40
            ? `${outputLength} characters`
            : current.output || "Empty",
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor={`${id}-text`} className={labelClass}>
            Text
          </label>
          <input
            id={`${id}-text`}
            className={`${inputClass} w-full`}
            value={text}
            maxLength={40}
            onChange={(e) => setText(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor={`${id}-pattern`} className={labelClass}>
            Pattern
          </label>
          <input
            id={`${id}-pattern`}
            className={`${inputClass} w-full`}
            value={pattern}
            maxLength={12}
            onChange={(e) => setPattern(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor={`${id}-replacement`} className={labelClass}>
            Replacement
          </label>
          <input
            id={`${id}-replacement`}
            className={`${inputClass} w-full`}
            value={replacement}
            maxLength={12}
            onChange={(e) => setReplacement(e.target.value)}
          />
        </div>
      </div>
      <StepControls {...trace.controls} />
      <Panel title="Text · zero-based positions">
        <div className="flex flex-wrap gap-2">
          {[...text].map((letter, index) => (
            <div key={index} className="text-center">
              <TokenCell
                active={index === current?.textIndex}
                success={Boolean(current?.matched.includes(index))}
              >
                {letter === " " ? "␣" : letter}
              </TokenCell>
              <span className="mt-1 block font-mono text-[10px] text-muted-foreground">
                {index}
              </span>
            </div>
          ))}
        </div>
      </Panel>
      <Panel title={`Pattern · candidate start ${current?.start ?? 0}`}>
        <div className="flex flex-wrap gap-2">
          {[...pattern].map((letter, index) => (
            <TokenCell key={index} active={index === current?.patternIndex}>
              {letter === " " ? "␣" : letter}
            </TokenCell>
          ))}
        </div>
      </Panel>
      <Panel title="Output">
        <output className="block min-h-8 break-all font-mono text-lg">
          {current?.output || "∅"}
        </output>
      </Panel>
      <StatusMessage
        tone={current?.error ? "error" : current?.done ? "success" : "progress"}
      >
        {current?.action}
      </StatusMessage>
    </VisualizerLab>
  );
}
