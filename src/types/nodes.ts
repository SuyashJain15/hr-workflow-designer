// ─── Node Data Types ────────────────────────────────────────────────────────

export type NodeKind = 'start' | 'task' | 'approval' | 'automated' | 'end';

export interface KeyValuePair {
  key: string;
  value: string;
}

export interface StartNodeData {
  kind: 'start';
  title: string;
  metadata: KeyValuePair[];
}

export interface TaskNodeData {
  kind: 'task';
  title: string;
  description: string;
  assignee: string;
  dueDate: string;
  customFields: KeyValuePair[];
}

export interface ApprovalNodeData {
  kind: 'approval';
  title: string;
  approverRole: string;
  autoApproveThreshold: number;
}

export interface AutomatedNodeData {
  kind: 'automated';
  title: string;
  actionId: string;
  parameters: Record<string, string>;
}

export interface EndNodeData {
  kind: 'end';
  message: string;
  includeSummary: boolean;
}

export type WorkflowNodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutomatedNodeData
  | EndNodeData;

// ─── Validation Status ────────────────────────────────────────────────────────

export type ValidationStatus = 'valid' | 'warning' | 'error' | 'idle';

export interface NodeValidationState {
  status: ValidationStatus;
  message?: string;
}
