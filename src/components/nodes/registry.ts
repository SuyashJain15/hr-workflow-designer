import type { NodeTypes } from 'reactflow';
import { Play, CheckSquare, ShieldCheck, Zap, Flag } from 'lucide-react';
import type { ComponentType } from 'react';
import { StartNode } from './StartNode';
import { TaskNode } from './TaskNode';
import { ApprovalNode } from './ApprovalNode';
import { AutomatedNode } from './AutomatedNode';
import { EndNode } from './EndNode';
import type { WorkflowNodeData, NodeKind } from '@/types/nodes';

// ─── Node Registry Entry ──────────────────────────────────────────────────────

export interface NodeRegistryEntry {
  kind: NodeKind;
  label: string;
  description: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  color: string;        // Tailwind text color
  bgColor: string;      // Tailwind bg color (for palette)
  borderColor: string;  // Tailwind border color
  component: ComponentType<{ data: WorkflowNodeData; selected: boolean }>;
  defaultData: WorkflowNodeData;
  canHaveMultiple: boolean;
}

// ─── Registry Definition ──────────────────────────────────────────────────────

export const NODE_REGISTRY: Record<NodeKind, NodeRegistryEntry> = {
  start: {
    kind: 'start',
    label: 'Start',
    description: 'Entry point of the workflow',
    icon: Play,
    color: 'text-emerald-400',
    bgColor: 'bg-emerald-500/10',
    borderColor: 'border-emerald-600/40',
    component: StartNode as ComponentType<{ data: WorkflowNodeData; selected: boolean }>,
    defaultData: { kind: 'start', title: 'Start', metadata: [] },
    canHaveMultiple: false,
  },
  task: {
    kind: 'task',
    label: 'Task',
    description: 'A manual task assigned to a user',
    icon: CheckSquare,
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-600/40',
    component: TaskNode as ComponentType<{ data: WorkflowNodeData; selected: boolean }>,
    defaultData: {
      kind: 'task',
      title: 'New Task',
      description: '',
      assignee: '',
      dueDate: '',
      customFields: [],
    },
    canHaveMultiple: true,
  },
  approval: {
    kind: 'approval',
    label: 'Approval',
    description: 'Requires sign-off from a role',
    icon: ShieldCheck,
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-600/40',
    component: ApprovalNode as ComponentType<{ data: WorkflowNodeData; selected: boolean }>,
    defaultData: {
      kind: 'approval',
      title: 'Approval Required',
      approverRole: 'Manager',
      autoApproveThreshold: 0,
    },
    canHaveMultiple: true,
  },
  automated: {
    kind: 'automated',
    label: 'Automated',
    description: 'Runs an automated action',
    icon: Zap,
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/10',
    borderColor: 'border-purple-600/40',
    component: AutomatedNode as ComponentType<{ data: WorkflowNodeData; selected: boolean }>,
    defaultData: { kind: 'automated', title: 'Automated Action', actionId: '', parameters: {} },
    canHaveMultiple: true,
  },
  end: {
    kind: 'end',
    label: 'End',
    description: 'Terminal point of the workflow',
    icon: Flag,
    color: 'text-rose-400',
    bgColor: 'bg-rose-500/10',
    borderColor: 'border-rose-600/40',
    component: EndNode as ComponentType<{ data: WorkflowNodeData; selected: boolean }>,
    defaultData: { kind: 'end', message: 'Workflow completed', includeSummary: true },
    canHaveMultiple: false,
  },
};

// ─── React Flow Node Types Map ────────────────────────────────────────────────

export const reactFlowNodeTypes: NodeTypes = {
  start: StartNode,
  task: TaskNode,
  approval: ApprovalNode,
  automated: AutomatedNode,
  end: EndNode,
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function getNodeRegistryEntry(kind: NodeKind): NodeRegistryEntry {
  return NODE_REGISTRY[kind];
}

export const NODE_KINDS = Object.keys(NODE_REGISTRY) as NodeKind[];
