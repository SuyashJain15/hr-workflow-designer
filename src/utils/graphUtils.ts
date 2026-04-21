import type { Edge, Node } from 'reactflow';
import type { WorkflowValidationIssue, WorkflowValidationResult } from '@/types/workflow';
import type { WorkflowNodeData } from '@/types/nodes';

// ─── Graph Traversal ──────────────────────────────────────────────────────────

/**
 * Topological sort of workflow nodes using Kahn's algorithm.
 * Returns ordered node IDs, or null if a cycle is detected.
 */
export function topologicalSort(
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[]
): string[] | null {
  const inDegree = new Map<string, number>();
  const adjacency = new Map<string, string[]>();

  for (const node of nodes) {
    inDegree.set(node.id, 0);
    adjacency.set(node.id, []);
  }

  for (const edge of edges) {
    adjacency.get(edge.source)?.push(edge.target);
    inDegree.set(edge.target, (inDegree.get(edge.target) ?? 0) + 1);
  }

  const queue: string[] = [];
  for (const [id, degree] of inDegree.entries()) {
    if (degree === 0) queue.push(id);
  }

  const sorted: string[] = [];
  while (queue.length > 0) {
    const nodeId = queue.shift()!;
    sorted.push(nodeId);
    for (const neighbor of adjacency.get(nodeId) ?? []) {
      const newDegree = (inDegree.get(neighbor) ?? 1) - 1;
      inDegree.set(neighbor, newDegree);
      if (newDegree === 0) queue.push(neighbor);
    }
  }

  return sorted.length === nodes.length ? sorted : null;
}

/**
 * Detect if the graph has any cycles.
 */
export function hasCycle(nodes: Node<WorkflowNodeData>[], edges: Edge[]): boolean {
  return topologicalSort(nodes, edges) === null;
}

/**
 * Find all nodes that are not connected by any edges.
 */
export function findIsolatedNodes(
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[]
): string[] {
  const connected = new Set<string>();
  for (const edge of edges) {
    connected.add(edge.source);
    connected.add(edge.target);
  }
  return nodes
    .filter((n) => !connected.has(n.id))
    .map((n) => n.id);
}

// ─── Workflow Validation ──────────────────────────────────────────────────────

export function validateWorkflow(
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[]
): WorkflowValidationResult {
  const issues: WorkflowValidationIssue[] = [];

  if (nodes.length === 0) {
    issues.push({ severity: 'error', message: 'Workflow has no nodes.' });
    return { isValid: false, issues };
  }

  // Rule 1: Exactly one Start node
  const startNodes = nodes.filter((n) => n.data.kind === 'start');
  if (startNodes.length === 0) {
    issues.push({ severity: 'error', message: 'Workflow must have exactly one Start node.' });
  } else if (startNodes.length > 1) {
    issues.push({
      severity: 'error',
      message: `Found ${startNodes.length} Start nodes. Only one is allowed.`,
    });
  }

  // Rule 2: Exactly one End node
  const endNodes = nodes.filter((n) => n.data.kind === 'end');
  if (endNodes.length === 0) {
    issues.push({ severity: 'error', message: 'Workflow must have at least one End node.' });
  }

  // Rule 3: No cycles
  if (hasCycle(nodes, edges)) {
    issues.push({ severity: 'error', message: 'Workflow contains a cycle (loop).' });
  }

  // Rule 4: No isolated nodes
  const isolated = findIsolatedNodes(nodes, edges);
  for (const id of isolated) {
    const node = nodes.find((n) => n.id === id);
    const label = (node?.data as { title?: string })?.title ?? id;
    issues.push({
      severity: 'warning',
      message: `Node "${label}" is not connected to any other node.`,
      nodeId: id,
    });
  }

  // Rule 5: Start node should have no incoming edges
  if (startNodes.length === 1) {
    const startId = startNodes[0].id;
    const hasIncoming = edges.some((e) => e.target === startId);
    if (hasIncoming) {
      issues.push({
        severity: 'warning',
        message: 'Start node should not have incoming connections.',
        nodeId: startId,
      });
    }
  }

  // Rule 6: End node should have no outgoing edges
  for (const endNode of endNodes) {
    const hasOutgoing = edges.some((e) => e.source === endNode.id);
    if (hasOutgoing) {
      issues.push({
        severity: 'warning',
        message: 'End node should not have outgoing connections.',
        nodeId: endNode.id,
      });
    }
  }

  const hasErrors = issues.some((i) => i.severity === 'error');
  return { isValid: !hasErrors, issues };
}

// ─── Serialization ────────────────────────────────────────────────────────────

export function serializeWorkflow(
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[],
  meta: { id: string; name: string; description: string }
) {
  return {
    ...meta,
    version: '1.0.0',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    nodes: nodes.map((n) => ({
      id: n.id,
      type: n.type,
      position: n.position,
      data: n.data,
    })),
    edges: edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      sourceHandle: e.sourceHandle,
      targetHandle: e.targetHandle,
    })),
  };
}
