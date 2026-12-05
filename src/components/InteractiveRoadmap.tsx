import React from 'react';
import Link from 'next/link';
import { Lock, Code2, Route, GitBranch, ArrowUpDown, Network, Package, Database } from 'lucide-react';


interface RoadmapNode {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  route: string;
  requiredPrograms: string[]; // Programs needed to unlock this
  side: 'left' | 'right';
}

const roadmapNodes: RoadmapNode[] = [
  {
    id: 'arrays',
    title: 'Arrays & Strings',
    description: 'Master memory allocation, pointers, and pattern matching.',
    icon: <Code2 size={20} />,
    route: '/program/program1',
    requiredPrograms: [],
    side: 'left'
  },
  {
    id: 'stacks',
    title: 'Stacks & Queues',
    description: 'LIFO & FIFO logic. Solve Hanoi, Postfix, and Buffers.',
    icon: <Database size={20} />,
    route: '/program/program3',
    requiredPrograms: ['program1', 'program2'], // Example: req array basics
    side: 'right'
  },
  {
    id: 'linked_lists',
    title: 'Linked Lists',
    description: 'Dynamic data, SLL, DLL, and Circular structures.',
    icon: <Network size={20} />,
    route: '/program/program7',
    requiredPrograms: ['program3', 'program6'], // Req stack/queue basics
    side: 'left'
  },
  {
    id: 'trees',
    title: 'Trees & BST',
    description: 'Hierarchical data and fast searching.',
    icon: <GitBranch size={20} />,
    route: '/tree-graph',
    requiredPrograms: ['program7', 'program8'], // Req linked list basics
    side: 'right'
  },
  {
    id: 'graphs',
    title: 'Graph Traversal',
    description: 'BFS/DFS and adjacency matrices.',
    icon: <Route size={20} />,
    route: '/visualizer', // Pathfinding uses graphs
    requiredPrograms: ['program10'], // Req BST
    side: 'left'
  },
  {
    id: 'sorting',
    title: 'Sorting Algorithms',
    description: 'Organize data efficiently. Quick, Merge, Heap.',
    icon: <ArrowUpDown size={20} />,
    route: '/sorting',
    requiredPrograms: [], // Usually can be learned independently
    side: 'right'
  },
  {
    id: 'dp',
    title: 'Dynamic Programming',
    description: 'Optimize with Knapsack and subproblems.',
    icon: <Package size={20} />,
    route: '/knapsack',
    requiredPrograms: ['program11'], // Advanced
    side: 'left'
  },
];

interface InteractiveRoadmapProps {
  completedPrograms: string[];
}

export const InteractiveRoadmap: React.FC<InteractiveRoadmapProps> = ({ completedPrograms }) => {
  // Calculate if a node is unlocked
  const isNodeUnlocked = (reqs: string[]) => {
    if (reqs.length === 0) return true;
    return reqs.some(req => completedPrograms.includes(req));
  };

  return (
    <section id="roadmap" className="scroll-mt-20 border-t py-12">
      <h2 className="font-display text-3xl font-semibold">Topic roadmap</h2>
      <p className="mt-2 text-muted-foreground">Complete programs to unlock advanced topics.</p>
      <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {roadmapNodes.map(node => {
          const unlocked = isNodeUnlocked(node.requiredPrograms);
          const content = <>
            <span className="flex items-center gap-2 font-display font-semibold">{node.icon} {node.title}</span>
            <span className="mt-2 block text-sm text-muted-foreground">{node.description}</span>
          </>;
          return <li key={node.id} className="rounded-md border bg-card">
            {unlocked ? <Link className="block h-full p-4 hover:bg-muted" href={node.route}>{content}</Link> :
              <div className="p-4">{content}<span className="mt-3 flex items-center gap-1 font-mono text-xs text-muted-foreground"><Lock size={12} /> Locked</span></div>}
          </li>;
        })}
      </ol>
    </section>
  );
};
