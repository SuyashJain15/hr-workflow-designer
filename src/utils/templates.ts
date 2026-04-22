import type { WorkflowNode, WorkflowEdge } from '@/types/workflow';

export interface WorkflowTemplate {
  name: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export const WORKFLOW_TEMPLATES: Record<string, WorkflowTemplate> = {
  'Employee Onboarding': {
    name: 'Employee Onboarding',
    nodes: [
      {
        id: 'onboarding-start',
        type: 'start',
        position: { x: 250, y: 50 },
        data: { kind: 'start', title: 'Start Onboarding', metadata: [] },
      },
      {
        id: 'onboarding-it',
        type: 'task',
        position: { x: 250, y: 150 },
        data: { kind: 'task', title: 'IT Setup', description: 'Setup laptop and accounts', assignee: 'IT Dept', dueDate: '', customFields: [] },
      },
      {
        id: 'onboarding-hr',
        type: 'task',
        position: { x: 250, y: 250 },
        data: { kind: 'task', title: 'HR Orientation', description: 'Company policies overview', assignee: 'HR', dueDate: '', customFields: [] },
      },
      {
        id: 'onboarding-end',
        type: 'end',
        position: { x: 250, y: 350 },
        data: { kind: 'end', message: 'Onboarding Complete', includeSummary: true },
      },
    ],
    edges: [
      { id: 'e1', source: 'onboarding-start', target: 'onboarding-it', type: 'smoothstep', animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } },
      { id: 'e2', source: 'onboarding-it', target: 'onboarding-hr', type: 'smoothstep', animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } },
      { id: 'e3', source: 'onboarding-hr', target: 'onboarding-end', type: 'smoothstep', animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } },
    ]
  },
  'Leave Approval': {
    name: 'Leave Approval',
    nodes: [
      {
        id: 'leave-start',
        type: 'start',
        position: { x: 250, y: 50 },
        data: { kind: 'start', title: 'Leave Request Submitted', metadata: [] },
      },
      {
        id: 'leave-approval',
        type: 'approval',
        position: { x: 250, y: 150 },
        data: { kind: 'approval', title: 'Manager Approval', approverRole: 'Manager', autoApproveThreshold: 0 },
      },
      {
        id: 'leave-auto',
        type: 'automated',
        position: { x: 250, y: 250 },
        data: { kind: 'automated', title: 'Update HR System', actionId: 'update_record', parameters: {} },
      },
      {
        id: 'leave-end',
        type: 'end',
        position: { x: 250, y: 350 },
        data: { kind: 'end', message: 'Leave Approved', includeSummary: true },
      },
    ],
    edges: [
      { id: 'e4', source: 'leave-start', target: 'leave-approval', type: 'smoothstep', animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } },
      { id: 'e5', source: 'leave-approval', target: 'leave-auto', type: 'smoothstep', animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } },
      { id: 'e6', source: 'leave-auto', target: 'leave-end', type: 'smoothstep', animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } },
    ]
  },
  'Doc Verification': {
    name: 'Doc Verification',
    nodes: [
      {
        id: 'doc-start',
        type: 'start',
        position: { x: 250, y: 50 },
        data: { kind: 'start', title: 'Document Uploaded', metadata: [] },
      },
      {
        id: 'doc-verify',
        type: 'approval',
        position: { x: 250, y: 150 },
        data: { kind: 'approval', title: 'Verify Document', approverRole: 'Compliance Officer', autoApproveThreshold: 0 },
      },
      {
        id: 'doc-auto',
        type: 'automated',
        position: { x: 250, y: 250 },
        data: { kind: 'automated', title: 'Send Confirmation', actionId: 'send_email', parameters: {} },
      },
      {
        id: 'doc-end',
        type: 'end',
        position: { x: 250, y: 350 },
        data: { kind: 'end', message: 'Verification Complete', includeSummary: true },
      },
    ],
    edges: [
      { id: 'e7', source: 'doc-start', target: 'doc-verify', type: 'smoothstep', animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } },
      { id: 'e8', source: 'doc-verify', target: 'doc-auto', type: 'smoothstep', animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } },
      { id: 'e9', source: 'doc-auto', target: 'doc-end', type: 'smoothstep', animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } },
    ]
  }
};
