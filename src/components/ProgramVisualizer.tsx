import type { ComponentType } from "react";
import InfixPostfixVisualizer from "./visualizers/InfixPostfixVisualizer";
import PostfixEvaluator from "./visualizers/PostfixEvaluator";
import TowerOfHanoi from "./TowerOfHanoi";
import CalendarVisualizer from "./visualizers/CalendarVisualizer";
import StringMatchVisualizer from "./visualizers/StringMatchVisualizer";
import StackVisualizer from "./visualizers/StackVisualizer";
import CircularQueue from "./visualizers/CircularQueue";
import LinkedListVisualizer from "./visualizers/LinkedListVisualizer";
import PolynomialVisualizer from "./visualizers/PolynomialVisualizer";
import BSTVisualizer from "./visualizers/BSTVisualizer";
import GraphVisualizer from "./visualizers/GraphVisualizer";
import HashTableVisualizer from "./visualizers/HashTableVisualizer";

function DoublyLinkedList() {
  return <LinkedListVisualizer initialIsDLL />;
}

const VISUALIZERS: Record<string, ComponentType> = {
  program1: CalendarVisualizer,
  program2: StringMatchVisualizer,
  program3: StackVisualizer,
  program4: InfixPostfixVisualizer,
  program5a: PostfixEvaluator,
  program5b: TowerOfHanoi,
  program6: CircularQueue,
  program7: LinkedListVisualizer,
  program8: DoublyLinkedList,
  program9: PolynomialVisualizer,
  program10: BSTVisualizer,
  program11: GraphVisualizer,
  program12: HashTableVisualizer,
};

function PendingVisualizer() {
  return (
    <p role="status" className="text-sm text-muted-foreground">
      This visualizer is not yet available. You can still study this program in
      the Source code tab.
    </p>
  );
}

export function ProgramVisualizer({ id }: { id: string }) {
  const Visualizer = VISUALIZERS[id] ?? PendingVisualizer;
  return <Visualizer />;
}
