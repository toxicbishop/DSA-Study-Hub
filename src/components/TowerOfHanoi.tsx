import { useEffect, useId, useMemo, useState } from "react";
import {
  inputClass, labelClass, Panel, StatusMessage, StepControls,
  VisualizerLab,
} from "./visualizers/shared";

type Peg = "A" | "B" | "C";
type Move = { disk: number; from: Peg; to: Peg };
const pegNames: Peg[] = ["A", "B", "C"];

function solve(count: number): Move[] {
  const moves: Move[] = [];
  const visit = (n: number, from: Peg, spare: Peg, to: Peg) => {
    if (n === 0) return;
    visit(n - 1, from, to, spare);
    moves.push({ disk: n, from, to });
    visit(n - 1, spare, from, to);
  };
  visit(count, "A", "B", "C");
  return moves;
}

export default function TowerOfHanoi() {
  const id = useId();
  const [count, setCount] = useState(3);
  const [speed, setSpeed] = useState(1000);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const moves = useMemo(() => solve(count), [count]);
  const pegs = useMemo(() => {
    const state: Record<Peg, number[]> = {
      A: Array.from({ length: count }, (_, index) => count - index),
      B: [],
      C: [],
    };
    for (const move of moves.slice(0, step)) {
      state[move.from].pop();
      state[move.to].push(move.disk);
    }
    return state;
  }, [count, moves, step]);

  const current = moves[step - 1];
  const complete = step === moves.length;
  const action = current
    ? `Move ${step}: disk ${current.disk} from ${current.from} to ${current.to}.`
    : `Ready. Move all ${count} disks from A to C.`;

  useEffect(() => {
    if (!playing) return;
    if (step >= moves.length) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setStep(value => value + 1), speed);
    return () => clearTimeout(timer);
  }, [playing, step, moves.length, speed]);

  const go = (next: number) => {
    setPlaying(false);
    setStep(Math.max(0, Math.min(moves.length, next)));
  };

  return (
    <VisualizerLab
      action={complete ? `${action} Puzzle complete.` : action}
      progress={{ step, total: moves.length + 1 }}
      values={{
        Disks: count,
        Moves: `${step} of ${moves.length}`,
        "Peg A": pegs.A.join(", ") || "Empty",
        "Peg B": pegs.B.join(", ") || "Empty",
        "Peg C": pegs.C.join(", ") || "Empty",
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-count`} className={labelClass}>Disks</label>
          <select id={`${id}-count`} className={`${inputClass} w-full`} value={count}
            onChange={event => {
              setCount(Number(event.target.value));
              setStep(0);
              setPlaying(false);
            }}>
            {[3, 4, 5, 6].map(value => (
              <option key={value} value={value}>{value} disks</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-speed`} className={labelClass}>Playback speed</label>
          <select id={`${id}-speed`} className={`${inputClass} w-full`} value={speed}
            onChange={event => setSpeed(Number(event.target.value))}>
            <option value={1600}>Slow · 1.6 seconds</option>
            <option value={1000}>Normal · 1 second</option>
            <option value={400}>Fast · 0.4 seconds</option>
          </select>
        </div>
      </div>
      <StepControls playing={playing}
        onToggle={() => {
          if (complete) setStep(0);
          setPlaying(value => !value);
        }}
        onPrevious={() => go(step - 1)} onNext={() => go(step + 1)}
        onReset={() => go(0)} step={step} total={moves.length + 1}
        disablePrevious={step === 0} disableNext={complete} />
      <Panel title={`Pegs · ${step} / ${moves.length} moves`}>
        <div className="relative h-60" role="img"
          aria-label={pegNames.map(peg =>
            `Peg ${peg}, bottom to top: ${pegs[peg].join(", ") || "empty"}`
          ).join(". ")}>
          {pegNames.map((peg, column) => (
            <div key={peg} className="absolute inset-y-0 w-1/3"
              style={{ left: `${column * 100 / 3}%` }}>
              <div className="absolute bottom-8 left-1/2 top-4 w-1.5 -translate-x-1/2 rounded-t bg-border" />
              <div className="absolute bottom-7 left-[5%] h-2 w-[90%] rounded bg-border" />
              <span className="absolute inset-x-0 bottom-0 text-center font-mono text-xs text-muted-foreground">
                {peg}{peg === "A" ? " · source" : peg === "C" ? " · target" : ""}
              </span>
            </div>
          ))}
          {Array.from({ length: count }, (_, index) => index + 1).map(disk => {
            const peg = pegNames.find(name => pegs[name].includes(disk)) ?? "A";
            const column = pegNames.indexOf(peg);
            const level = Math.max(0, pegs[peg].indexOf(disk));
            const width = 10 + disk / count * 18;
            return (
              <div key={disk} aria-hidden="true"
                className={`absolute flex h-6 items-center justify-center rounded-sm border font-mono text-xs font-semibold transition-all ease-in-out motion-reduce:transition-none ${
                  current?.disk === disk
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-primary/35 bg-accent text-accent-foreground"
                }`}
                style={{
                  width: `${width}%`,
                  left: `${column * 100 / 3 + 100 / 6 - width / 2}%`,
                  bottom: `${36 + level * 26}px`,
                  transitionDuration: `${Math.min(350, speed * 0.75)}ms`,
                }}>
                {disk}
              </div>
            );
          })}
        </div>
      </Panel>
      <StatusMessage tone={complete ? "success" : step ? "progress" : "info"}>
        {action}{complete && ` Solved in the minimum ${moves.length} moves.`}
      </StatusMessage>
      <p className="text-xs text-muted-foreground">
        Move one disk at a time. Never place a larger disk on a smaller one.
        Minimum moves: 2<sup>{count}</sup> − 1 = {moves.length}.
      </p>
    </VisualizerLab>
  );
}
