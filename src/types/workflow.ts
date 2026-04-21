import type { Edge, Node } from 'reactflow';
import type { WorkflowNodeData } from './nodes';

// ─── Workflow Schema ──────────────────────────────────────────────────────────

export type WorkflowNode = Node<WorkflowNodeData>;

export type WorkflowEdge = Edge;

export interface WorkflowSchema {
  id: string;
  name: string;
  description: string;
  version: string;
  createdAt: string;
  updatedAt: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

// ─── Validation ───────────────────────────────────────────────────────────────

export type WorkflowValidationSeverity = 'error' | 'warning' | 'info';

export interface WorkflowValidationIssue {
  severity: WorkflowValidationSeverity;
  message: string;
  nodeId?: string;
}

export interface WorkflowValidationResult {
  isValid: boolean;
  issues: WorkflowValidationIssue[];
}
