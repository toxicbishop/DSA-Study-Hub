import { useRouter } from "next/router";
import { CodeBlock } from "../components/CodeBlock";
import { Quiz } from "../components/Quiz";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  Database,
} from "lucide-react";
import Link from "next/link";
import { PROGRAM_ROWS } from "../data/program-meta";
import ProgramSimulator from "../components/ProgramSimulator";
import { useProgramSimulator } from "../hooks/useProgramSimulator";
import { C_CODE, CPP_CODE, PYTHON_CODE, JAVA_CODE } from "../data/programs";

// Visualizer imports
import CalendarVisualizer from "../components/CalendarVisualizer";
import StringMatchVisualizer from "../components/StringMatchVisualizer";
import StackVisualizer from "../components/StackVisualizer";
import InfixPostfixVisualizer from "../components/InfixPostfixVisualizer";
import PostfixEvaluator from "../components/PostfixEvaluator";
import { ProgramVisualizer } from "../components/ProgramVisualizer";
import * as Tabs from "@radix-ui/react-tabs";
import CircularQueue from "../components/CircularQueue";
import LinkedListVisualizer from "../components/LinkedListVisualizer";
import PolynomialVisualizer from "../components/PolynomialVisualizer";
import BSTVisualizer from "../components/BSTVisualizer";
import GraphVisualizer from "../components/GraphVisualizer";
import HashTableVisualizer from "../components/HashTableVisualizer";

export interface ProgramViewProps {
  completedPrograms: string[];
  progressReady: boolean;
  saving: boolean;
  toggleProgramComplete: (id: string) => void;
  selectedLanguage: string;
  setSelectedLanguage: (lang: string) => void;
  darkMode: boolean;
}

const DESCRIPTIONS: Record<string, string> = {
  program1:
    "Create and update a week of activities stored as an array of structures.",
  program2:
    "Follow character comparisons, backtracking, and replacement one step at a time.",
  program3:
    "Explore last-in, first-out operations and use a stack to test palindromes.",
  program4:
    "Use operator precedence and a stack to convert expressions into postfix form.",
  program5a:
    "Evaluate postfix expressions by tracing every operand and operator on the stack.",
  program5b:
    "Watch recursion solve the classic disk-moving puzzle, move by move.",
  program6:
    "See front and rear pointers wrap around a fixed-size circular buffer.",
  program7: "Build a singly linked list and follow each node's next pointer.",
  program8:
    "Build a doubly linked list with forward and backward node connections.",
  program9:
    "Represent polynomial terms as circular nodes and evaluate the expression.",
  program10:
    "Insert and search values, then animate all three binary-tree traversals.",
  program11:
    "Edit a directed graph and compare breadth-first with depth-first traversal.",
  program12: "Insert keys and resolve collisions with animated linear probing.",
};

const LANGUAGES = { c: "C", cpp: "C++", python: "Python", java: "Java" };
const SOURCES: Record<string, Record<string, string>> = {
  c: C_CODE,
  cpp: CPP_CODE,
  python: PYTHON_CODE,
  java: JAVA_CODE,
};

export function ProgramView({
  completedPrograms: completed,
  progressReady,
  saving,
  toggleProgramComplete,
  selectedLanguage,
  setSelectedLanguage,
  darkMode,
}: ProgramViewProps) {
  const router = useRouter();
  const id = typeof router.query.id === "string" ? router.query.id : "";
  const simulator = useProgramSimulator(id);

  const renderInteractiveVisualizer = (progId: string) => {
    switch (progId) {
      case "program1":
        return <CalendarVisualizer />;
      case "program2":
        return <StringMatchVisualizer />;
      case "program3":
        return <StackVisualizer />;
      case "program4":
        return <InfixPostfixVisualizer />;
      case "program5a":
        return <PostfixEvaluator />;
      case "program6":
        return <CircularQueue />;
      case "program7":
        return <LinkedListVisualizer key="program7" initialIsDLL={false} />;
      case "program8":
        return <LinkedListVisualizer key="program8" initialIsDLL={true} />;
      case "program9":
        return <PolynomialVisualizer />;
      case "program10":
        return <BSTVisualizer />;
      case "program11":
        return <GraphVisualizer />;
      case "program12":
        return <HashTableVisualizer />;
      default:
        return null;
    }
  };

  const programIndex = PROGRAM_ROWS.findIndex((item) => item.id === id);
  const program = PROGRAM_ROWS[programIndex];
  if (!program) {
    return (
      <div className="min-h-screen grid-paper">
        <div className="mx-auto max-w-2xl px-4 py-24 text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-state-error">
            Unknown program
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold">
            This lab sheet does not exist.
          </h1>
          <p className="mt-3 text-muted-foreground">
            Choose one of the thirteen programs from the index.
          </p>
          <Link
            href="/#programs"
            className="mt-6 inline-flex items-center gap-2 rounded-sm bg-primary px-4 py-2.5 font-medium text-primary-foreground"
          >
            <ArrowLeft className="size-4" /> Back to programs
          </Link>
        </div>
      </div>
    );
  }

  const done = completed.includes(id);
  const previous = PROGRAM_ROWS[programIndex - 1];
  const next = PROGRAM_ROWS[programIndex + 1];

  return (
    <div className="min-h-screen grid-paper">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <Link
          href="/#programs"
          className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" /> Program index
        </Link>

        <header className="mb-6 flex flex-col gap-5 border-b pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="mb-3 flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              <span className="rounded-sm bg-primary px-2 py-1 text-primary-foreground">
                {program.code}
              </span>
              <span>{program.category}</span>
              <span aria-hidden="true">/</span>
              <span>{program.difficulty}</span>
            </div>
            <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {program.title}
            </h1>
            <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
              {DESCRIPTIONS[id]}
            </p>
            <div className="mt-4 flex flex-wrap gap-4 font-mono text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Clock3 className="size-3.5" /> Time {program.time}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Database className="size-3.5" /> Space {program.space}
              </span>
            </div>
          </div>
          <button
            type="button"
            disabled={!progressReady || saving}
            onClick={() => toggleProgramComplete(id)}
            aria-pressed={done}
            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-sm border px-4 py-2.5 text-sm font-medium transition-all hover:-translate-y-0.5 ${
              done
                ? "border-state-done/40 bg-state-done/10 text-state-done"
                : "bg-card hover:bg-muted"
            }`}
          >
            {done ? (
              <CheckCircle2 className="size-4" />
            ) : (
              <Check className="size-4" />
            )}
            {!progressReady
              ? "Loading progress…"
              : saving
                ? "Saving…"
                : done
                  ? "Completed"
                  : "Mark as completed"}
          </button>
        </header>

        <Tabs.Root defaultValue="Visualizer">
          <Tabs.List
            className="mb-5 flex w-fit max-w-full flex-wrap gap-1 rounded-md border bg-card p-1"
            aria-label="Program workspace"
          >
            {[
              "Visualizer",
              "Source code",
              "Console",
              "Quiz",
              ...(id === "program5b" ? [] : ["Practice"]),
            ].map((label) => (
              <Tabs.Trigger
                key={label}
                value={label}
                className="rounded-sm px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                {label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          <Tabs.Content value="Visualizer">
            <ProgramVisualizer id={id} />
          </Tabs.Content>
          <Tabs.Content value="Practice">
            {renderInteractiveVisualizer(id)}
          </Tabs.Content>
          <Tabs.Content value="Console">
            <ProgramSimulator
              activeView={id}
              darkMode={darkMode}
              {...simulator}
            />
          </Tabs.Content>
          <Tabs.Content value="Quiz">
            <Quiz programId={id} darkMode={darkMode} />
          </Tabs.Content>
          <Tabs.Content value="Source code">
            <Tabs.Root
              value={selectedLanguage}
              onValueChange={setSelectedLanguage}
              className="min-w-0 rounded-md border bg-card p-4 shadow-sheet"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <Tabs.List
                  aria-label="Programming language"
                  className="flex flex-wrap gap-1"
                >
                  {Object.entries(LANGUAGES).map(([key, name]) => (
                    <Tabs.Trigger
                      key={key}
                      value={key}
                      className="rounded-sm px-3 py-2 font-mono text-xs hover:bg-muted data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                    >
                      {name}
                    </Tabs.Trigger>
                  ))}
                </Tabs.List>
                <a
                  className="text-sm text-primary hover:underline"
                  href="https://www.onlinegdb.com/online_c_compiler"
                  target="_blank"
                  rel="noreferrer"
                >
                  Run online ↗
                </a>
              </div>
              {Object.keys(LANGUAGES).map((language) => (
                <Tabs.Content
                  key={language}
                  value={language}
                  className="max-h-[42rem] overflow-auto"
                >
                  <CodeBlock
                    code={SOURCES[language][id] ?? "// Source unavailable"}
                    language={language}
                    darkMode={darkMode}
                  />
                </Tabs.Content>
              ))}
            </Tabs.Root>
          </Tabs.Content>
        </Tabs.Root>
        <nav
          className="mt-8 grid gap-3 border-t pt-6 sm:grid-cols-2"
          aria-label="Adjacent programs"
        >
          {previous ? (
            <Link
              href={`/program/${previous.id}`}
              className="group rounded-md border bg-card p-4 transition-colors hover:bg-muted"
            >
              <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                <ArrowLeft className="size-3.5" /> Previous · {previous.code}
              </span>
              <span className="mt-2 block font-medium group-hover:text-primary">
                {previous.title}
              </span>
            </Link>
          ) : (
            <span className="hidden sm:block" />
          )}
          {next && (
            <Link
              href={`/program/${next.id}`}
              className="group rounded-md border bg-card p-4 text-right transition-colors hover:bg-muted"
            >
              <span className="flex items-center justify-end gap-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                Next · {next.code} <ArrowRight className="size-3.5" />
              </span>
              <span className="mt-2 block font-medium group-hover:text-primary">
                {next.title}
              </span>
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
}
