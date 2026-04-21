import { describe, it, expect } from 'vitest';
import type { Node, Edge } from 'reactflow';
import type { WorkflowNodeData } from '@/types/nodes';
import {
  topologicalSort,
  hasCycle,
  findIsolatedNodes,
  validateWorkflow,
} from '@/utils/graphUtils';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeNode(id: string, kind: WorkflowNodeData['kind']): Node<WorkflowNodeData> {
  return {
    id,
    type: kind,
    position: { x: 0, y: 0 },
    data: { kind, title: id } as WorkflowNodeData,
  };
}

function makeEdge(id: string, source: string, target: string): Edge {
  return { id, source, target };
}

// ─── Topological Sort ─────────────────────────────────────────────────────────

describe('topologicalSort', () => {
  it('returns ordered IDs for a simple linear graph', () => {
    const nodes = [makeNode('a', 'start'), makeNode('b', 'task'), makeNode('c', 'end')];
    const edges = [makeEdge('e1', 'a', 'b'), makeEdge('e2', 'b', 'c')];
    const result = topologicalSort(nodes, edges);
    expect(result).not.toBeNull();
    expect(result![0]).toBe('a');
    expect(result![result!.length - 1]).toBe('c');
  });

  it('returns null when a cycle is detected', () => {
    const nodes = [makeNode('a', 'task'), makeNode('b', 'task'), makeNode('c', 'task')];
    const edges = [
      makeEdge('e1', 'a', 'b'),
      makeEdge('e2', 'b', 'c'),
      makeEdge('e3', 'c', 'a'), // cycle
    ];
    expect(topologicalSort(nodes, edges)).toBeNull();
  });

  it('handles a diamond (fork-join) graph', () => {
    const nodes = [
      makeNode('start', 'start'),
      makeNode('task1', 'task'),
      makeNode('task2', 'task'),
      makeNode('end', 'end'),
    ];
    const edges = [
      makeEdge('e1', 'start', 'task1'),
      makeEdge('e2', 'start', 'task2'),
      makeEdge('e3', 'task1', 'end'),
      makeEdge('e4', 'task2', 'end'),
    ];
    const result = topologicalSort(nodes, edges);
    expect(result).not.toBeNull();
    expect(result!.length).toBe(4);
    expect(result![0]).toBe('start');
    expect(result![result!.length - 1]).toBe('end');
  });
});

// ─── Cycle Detection ──────────────────────────────────────────────────────────

describe('hasCycle', () => {
  it('returns false for acyclic graph', () => {
    const nodes = [makeNode('a', 'start'), makeNode('b', 'end')];
    const edges = [makeEdge('e1', 'a', 'b')];
    expect(hasCycle(nodes, edges)).toBe(false);
  });

  it('returns true for cyclic graph', () => {
    const nodes = [makeNode('a', 'task'), makeNode('b', 'task')];
    const edges = [makeEdge('e1', 'a', 'b'), makeEdge('e2', 'b', 'a')];
    expect(hasCycle(nodes, edges)).toBe(true);
  });

  it('returns false for empty graph', () => {
    expect(hasCycle([], [])).toBe(false);
  });
});

// ─── Isolated Nodes ───────────────────────────────────────────────────────────

describe('findIsolatedNodes', () => {
  it('returns isolated node IDs', () => {
    const nodes = [makeNode('a', 'start'), makeNode('b', 'task'), makeNode('orphan', 'task')];
    const edges = [makeEdge('e1', 'a', 'b')];
    expect(findIsolatedNodes(nodes, edges)).toContain('orphan');
  });

  it('returns empty array when all nodes are connected', () => {
    const nodes = [makeNode('a', 'start'), makeNode('b', 'end')];
    const edges = [makeEdge('e1', 'a', 'b')];
    expect(findIsolatedNodes(nodes, edges)).toHaveLength(0);
  });
});

// ─── Workflow Validation ──────────────────────────────────────────────────────

describe('validateWorkflow', () => {
  it('returns valid for a proper start → task → end workflow', () => {
    const nodes = [makeNode('s', 'start'), makeNode('t', 'task'), makeNode('e', 'end')];
    const edges = [makeEdge('e1', 's', 't'), makeEdge('e2', 't', 'e')];
    const result = validateWorkflow(nodes, edges);
    expect(result.isValid).toBe(true);
    expect(result.issues.filter((i) => i.severity === 'error')).toHaveLength(0);
  });

  it('returns error when no start node', () => {
    const nodes = [makeNode('t', 'task'), makeNode('e', 'end')];
    const edges = [makeEdge('e1', 't', 'e')];
    const result = validateWorkflow(nodes, edges);
    expect(result.isValid).toBe(false);
    expect(result.issues.some((i) => i.message.includes('Start node'))).toBe(true);
  });

  it('returns error when multiple start nodes', () => {
    const nodes = [makeNode('s1', 'start'), makeNode('s2', 'start'), makeNode('e', 'end')];
    const edges = [makeEdge('e1', 's1', 'e'), makeEdge('e2', 's2', 'e')];
    const result = validateWorkflow(nodes, edges);
    expect(result.isValid).toBe(false);
  });

  it('returns error for cyclic workflow', () => {
    const nodes = [makeNode('s', 'start'), makeNode('t', 'task'), makeNode('e', 'end')];
    const edges = [
      makeEdge('e1', 's', 't'),
      makeEdge('e2', 't', 's'), // cycle
      makeEdge('e3', 't', 'e'),
    ];
    const result = validateWorkflow(nodes, edges);
    expect(result.isValid).toBe(false);
  });

  it('returns warning for isolated nodes', () => {
    const nodes = [makeNode('s', 'start'), makeNode('orphan', 'task'), makeNode('e', 'end')];
    const edges = [makeEdge('e1', 's', 'e')];
    const result = validateWorkflow(nodes, edges);
    expect(result.issues.some((i) => i.severity === 'warning' && i.nodeId === 'orphan')).toBe(true);
  });
});
