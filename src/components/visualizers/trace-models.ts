/** Pedagogical traces adapted from the original DSA Study Hub algorithms. */
export type Action = { action: string; error?: boolean; done?: boolean };
export type MatchStep = Action & {
  textIndex: number;
  patternIndex: number;
  start: number;
  output: string;
  matched: number[];
  replacements: number;
};
export function matchTrace(
  text: string,
  pattern: string,
  replacement: string,
): MatchStep[] {
  const s = [...text],
    p = [...pattern];
  const steps: MatchStep[] = [];
  let output = "",
    replacements = 0;
  const record = (
    start: number,
    textIndex: number,
    patternIndex: number,
    matched: number[],
    action: string,
    extra: Partial<Action> = {},
  ) =>
    steps.push({
      start,
      textIndex,
      patternIndex,
      output,
      replacements,
      matched: [...matched],
      action,
      ...extra,
    });
  record(0, -1, -1, [], "Initialize text and pattern pointers.");
  if (!p.length) {
    record(0, -1, -1, [], "Enter a nonempty pattern.", { error: true });
    return steps;
  }
  for (let c = 0; c < s.length; ) {
    let i = 0;
    const matched: number[] = [];
    while (i < p.length && c + i < s.length && s[c + i] === p[i]) {
      matched.push(c + i);
      record(
        c,
        c + i,
        i,
        matched,
        `Compare text[${c + i}] with pattern[${i}]: '${s[c + i]}' matches.`,
      );
      i++;
    }
    if (i === p.length) {
      replacements++;
      output += replacement;
      record(
        c,
        c + i - 1,
        i - 1,
        matched,
        `Full match at index ${c}. Append '${replacement}' and skip ${p.length} characters.`,
      );
      c += p.length;
    } else {
      output += s[c] ?? "";
      record(
        c,
        c + i,
        i,
        matched,
        `Mismatch at text[${c + i}]. Copy '${s[c]}' and restart at ${c + 1}.`,
      );
      c++;
    }
  }
  record(
    s.length,
    -1,
    -1,
    [],
    replacements > 0
      ? "Replacement complete."
      : "Pattern not found; text is unchanged.",
    { done: true },
  );
  return steps;
}

export type PalindromeStep = Action & {
  stack: string[];
  reversed: string;
  position: number;
};
export function palindromeTrace(word: string): PalindromeStep[] {
  const letters = [...word];
  const stack: string[] = [];
  let reversed = "";
  const steps: PalindromeStep[] = [
    {
      stack: [],
      reversed,
      position: -1,
      action: "Initialize an empty character stack.",
    },
  ];
  letters.forEach((letter, position) => {
    stack.push(letter);
    steps.push({
      stack: [...stack],
      reversed,
      position,
      action: `Push '${letter}' onto the stack.`,
    });
  });
  while (stack.length) {
    const letter = stack.pop() ?? "";
    reversed += letter;
    steps.push({
      stack: [...stack],
      reversed,
      position: reversed.length - 1,
      action: `Pop '${letter}'; append it to the reversed word.`,
    });
  }
  steps.push({
    stack: [],
    reversed,
    position: -1,
    action: !word
      ? "Enter a word to check."
      : reversed === word
        ? `${word} is a palindrome.`
        : `${word} is not a palindrome.`,
    done: !!word,
    error: !word,
  });
  return steps;
}

export type QueueState = {
  slots: (string | null)[];
  front: number;
  rear: number;
  count: number;
};
export const emptyQueue = (size = 5): QueueState => ({
  slots: Array<string | null>(size).fill(null),
  front: -1,
  rear: -1,
  count: 0,
});
export function queueOperation(
  state: QueueState,
  operation: "enqueue" | "dequeue",
  value = "",
): QueueState & Action {
  const slots = [...state.slots],
    size = slots.length;
  if (operation === "enqueue") {
    if (!value.trim())
      return { ...state, action: "Enter a value to enqueue.", error: true };
    if (state.count === size)
      return {
        ...state,
        action: "Queue overflow: all five slots are occupied.",
        error: true,
      };
    const rear = (state.rear + 1) % size,
      front = state.count ? state.front : rear;
    slots[rear] = value.trim();
    return {
      slots,
      front,
      rear,
      count: state.count + 1,
      action: `Enqueue '${value.trim()}' at index ${rear}. Rear = (${state.rear} + 1) mod ${size} = ${rear}.`,
    };
  }
  if (!state.count)
    return {
      ...state,
      action: "Queue underflow: nothing to dequeue.",
      error: true,
    };
  const removed = slots[state.front];
  slots[state.front] = null;
  const count = state.count - 1;
  return {
    slots,
    count,
    front: count ? (state.front + 1) % size : -1,
    rear: count ? state.rear : -1,
    action: `Dequeue '${removed}' from index ${state.front}. ${count ? `Front advances to ${(state.front + 1) % size}.` : "Queue is now empty; reset both pointers to -1."}`,
  };
}

export type HashStep = Action & {
  table: (number | null)[];
  active: number;
  probed: number[];
};
export function hashTrace(
  table: readonly (number | null)[],
  key: number,
  operation: "insert" | "search",
): HashStep[] {
  const slots = [...table],
    size = slots.length,
    probed: number[] = [];
  const steps: HashStep[] = [];
  const record = (
    active: number,
    action: string,
    extra: Partial<Action> = {},
  ) =>
    steps.push({
      table: [...slots],
      active,
      probed: [...probed],
      action,
      ...extra,
    });
  if (!Number.isSafeInteger(key) || key < 0) {
    record(-1, "Enter a nonnegative whole-number key.", { error: true });
    return steps;
  }
  const home = key % size;
  record(home, `Hash(${key}) = ${key} mod ${size} = ${home}.`);
  for (let offset = 0; offset < size; offset++) {
    const index = (home + offset) % size;
    probed.push(index);
    if (slots[index] === key) {
      record(
        index,
        operation === "search"
          ? `Found key ${key} at index ${index}.`
          : `Key ${key} already exists at index ${index}.`,
        { done: true },
      );
      return steps;
    }
    if (slots[index] === null) {
      if (operation === "insert") {
        slots[index] = key;
        record(index, `Insert key ${key} at empty index ${index}.`, {
          done: true,
        });
      } else
        record(index, `Empty index ${index}: key ${key} is not in the table.`, {
          done: true,
        });
      return steps;
    }
    record(
      index,
      `Collision at index ${index} with ${slots[index]}. Probe (${index} + 1) mod ${size} = ${(index + 1) % size}.`,
    );
  }
  record(
    -1,
    operation === "insert"
      ? "Table overflow: all ten slots are occupied."
      : `All ten slots checked: key ${key} was not found.`,
    operation === "insert" ? { error: true } : { done: true },
  );
  return steps;
}

export type PolyTerm = {
  id: number;
  coef: number;
  xexp: number;
  yexp: number;
  zexp: number;
};
export const DEFAULT_TERMS: PolyTerm[] = [
  { id: 1, coef: 3, xexp: 2, yexp: 1, zexp: 1 },
  { id: 2, coef: -2, xexp: 1, yexp: 2, zexp: 0 },
  { id: 3, coef: 5, xexp: 0, yexp: 0, zexp: 3 },
];
export type PolyStep = Action & {
  active: number;
  total: number;
  termValue: number;
};
export function polynomialTrace(
  terms: readonly PolyTerm[],
  x: number,
  y: number,
  z: number,
): PolyStep[] {
  let total = 0;
  const steps: PolyStep[] = [
    {
      active: -1,
      total: 0,
      termValue: 0,
      action: "Start at the circular list head. Initialize sum = 0.",
    },
  ];
  if (![x, y, z].every(Number.isFinite))
    return [
      {
        active: -1,
        total: 0,
        termValue: 0,
        action: "Enter finite values for x, y, and z.",
        error: true,
      },
    ];
  for (const [active, term] of terms.entries()) {
    const termValue =
      term.coef * x ** term.xexp * y ** term.yexp * z ** term.zexp;
    if (!Number.isFinite(termValue) || !Number.isFinite(total + termValue)) {
      steps.push({
        active,
        total,
        termValue: 0,
        action: "Evaluation exceeds the supported numeric range.",
        error: true,
      });
      return steps;
    }
    total += termValue;
    steps.push({
      active,
      total,
      termValue,
      action: `Term ${active + 1}: ${term.coef} × ${x}^${term.xexp} × ${y}^${term.yexp} × ${z}^${term.zexp} = ${termValue}. Sum = ${total}; follow next.`,
    });
  }
  steps.push({
    active: -1,
    total,
    termValue: 0,
    action: `Return to the head. Evaluation complete: ${total}.`,
    done: true,
  });
  return steps;
}
