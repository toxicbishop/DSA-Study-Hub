import { Fragment, useId, useMemo, useState } from "react";
import { ArrowRight, Plus, RotateCcw, Trash2 } from "lucide-react";
import {
  ControlButton,
  inputClass,
  labelClass,
  Panel,
  StatusMessage,
  StepControls,
  VisualizerLab,
  useTrace,
} from "./shared";
import { DEFAULT_TERMS, polynomialTrace, type PolyTerm } from "./trace-models";
const termText = (term: PolyTerm) =>
  `${term.coef}x^${term.xexp}y^${term.yexp}z^${term.zexp}`;
export default function PolynomialVisualizer() {
  const id = useId();
  const [terms, setTerms] = useState(DEFAULT_TERMS);
  const [nextId, setNextId] = useState(4);
  const [coef, setCoef] = useState("4"),
    [xexp, setXexp] = useState("1"),
    [yexp, setYexp] = useState("1"),
    [zexp, setZexp] = useState("1");
  const [x, setX] = useState("2"),
    [y, setY] = useState("3"),
    [z, setZ] = useState("1");
  const [message, setMessage] = useState(""),
    [error, setError] = useState(false);
  const steps = useMemo(
    () =>
      polynomialTrace(
        terms,
        x.trim() ? Number(x) : NaN,
        y.trim() ? Number(y) : NaN,
        z.trim() ? Number(z) : NaN,
      ),
    [terms, x, y, z],
  );
  const trace = useTrace(steps),
    current = trace.current;
  function add() {
    const values = [coef, xexp, yexp, zexp];
    if (
      terms.length >= 10 ||
      values.some((v) => !v.trim() || !Number.isSafeInteger(Number(v))) ||
      [xexp, yexp, zexp].some((v) => Number(v) < 0 || Number(v) > 12)
    ) {
      setError(true);
      setMessage(
        "Use an integer coefficient, exponents from 0 to 12, and at most ten terms.",
      );
      return;
    }
    setTerms((values) => [
      ...values,
      {
        id: nextId,
        coef: Number(coef),
        xexp: Number(xexp),
        yexp: Number(yexp),
        zexp: Number(zexp),
      },
    ]);
    setNextId((v) => v + 1);
    setMessage(
      `Append term node ${nextId}; link its next pointer back to the head.`,
    );
    setError(false);
  }
  const clear = () => {
    setMessage("");
    setError(false);
  };
  return (
    <VisualizerLab
      action={message || current.action}
      progress={trace.controls}
      values={{
        Terms: terms.length,
        "Active term": current.active < 0 ? "None" : current.active + 1,
        "Term value":
          current.active < 0 || current.error ? "—" : current.termValue,
        "Running sum": current.total,
      }}
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Coefficient", suffix: "coef", value: coef, set: setCoef },
          { label: "x exponent", suffix: "xe", value: xexp, set: setXexp },
          { label: "y exponent", suffix: "ye", value: yexp, set: setYexp },
          { label: "z exponent", suffix: "ze", value: zexp, set: setZexp },
        ].map((field) => (
          <div key={field.suffix}>
            <label htmlFor={`${id}-${field.suffix}`} className={labelClass}>
              {field.label}
            </label>
            <input
              id={`${id}-${field.suffix}`}
              type="number"
              value={field.value}
              onChange={(e) => field.set(e.target.value)}
              className={`${inputClass} w-full`}
            />
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <ControlButton variant="primary" onClick={add}>
          <Plus className="size-4" />
          Add term
        </ControlButton>
        <ControlButton
          title="Restore polynomial"
          aria-label="Restore polynomial"
          onClick={() => {
            setTerms(DEFAULT_TERMS);
            setNextId(4);
            clear();
          }}
        >
          <RotateCcw className="size-4" />
        </ControlButton>
        <ControlButton
          title="Clear polynomial"
          aria-label="Clear polynomial"
          onClick={() => {
            setTerms([]);
            setMessage("Remove all term nodes. Empty polynomial = 0.");
            setError(false);
          }}
        >
          <Trash2 className="size-4" />
        </ControlButton>
      </div>
      <div className="overflow-x-auto pb-2">
        <div className="flex min-w-max items-center gap-2">
          <span className="font-mono text-xs text-muted-foreground">HEAD</span>
          <ArrowRight className="size-4 text-primary" />
          {terms.map((term, index) => (
            <Fragment key={term.id}>
              <article
                className={`w-36 rounded-sm border p-3 ${current?.active === index ? "border-primary bg-accent" : "bg-background"}`}
              >
                <div className="font-mono text-[10px] text-muted-foreground">
                  Node {term.id}
                </div>
                <p className="my-2 break-all font-mono text-sm">
                  {termText(term)}
                </p>
                <div className="flex justify-between border-t pt-2 font-mono text-[10px] text-muted-foreground">
                  <span>
                    next → {terms[(index + 1) % terms.length]?.id ?? "HEAD"}
                  </span>
                  <ControlButton
                    className="min-h-6 px-1 py-0"
                    title={`Remove term ${index + 1}`}
                    aria-label={`Remove term ${index + 1}`}
                    onClick={() => {
                      setTerms((values) =>
                        values.filter((t) => t.id !== term.id),
                      );
                      setMessage(
                        `Unlink term node ${term.id}; repair the circular next pointer.`,
                      );
                      setError(false);
                    }}
                  >
                    <Trash2 className="size-3" />
                  </ControlButton>
                </div>
              </article>
              <ArrowRight className="size-4 text-primary" />
            </Fragment>
          ))}
          <span className="font-mono text-xs text-primary">↩ HEAD</span>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "x value", suffix: "x", value: x, set: setX },
          { label: "y value", suffix: "y", value: y, set: setY },
          { label: "z value", suffix: "z", value: z, set: setZ },
        ].map((field) => (
          <div key={field.suffix}>
            <label htmlFor={`${id}-${field.suffix}`} className={labelClass}>
              {field.label}
            </label>
            <input
              id={`${id}-${field.suffix}`}
              type="number"
              value={field.value}
              onChange={(e) => {
                field.set(e.target.value);
                clear();
              }}
              className={`${inputClass} w-full`}
            />
          </div>
        ))}
      </div>
      <StepControls
        {...trace.controls}
        onNext={() => {
          clear();
          trace.controls.onNext();
        }}
        onPrevious={() => {
          clear();
          trace.controls.onPrevious();
        }}
        onToggle={() => {
          clear();
          trace.controls.onToggle();
        }}
        onReset={() => {
          clear();
          trace.controls.onReset();
        }}
      />
      <Panel title="Running sum">
        <output className="break-all font-mono text-2xl">
          {current?.total ?? 0}
        </output>
      </Panel>
      <StatusMessage
        tone={
          error || current?.error
            ? "error"
            : current?.done
              ? "success"
              : "progress"
        }
      >
        {message || current?.action}
      </StatusMessage>
    </VisualizerLab>
  );
}
