import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import {
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  type NodeChange,
  type EdgeChange,
  type Connection,
} from 'reactflow';
import type { WorkflowNode, WorkflowEdge } from '@/types/workflow';
import type { WorkflowNodeData } from '@/types/nodes';
import { generateId, generateWorkflowId } from '@/utils/idGenerator';

// ─── State Interface ──────────────────────────────────────────────────────────

interface WorkflowMeta {
  id: string;
  name: string;
  description: string;
}

interface HistoryEntry {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

interface WorkflowState {
  meta: WorkflowMeta;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  history: HistoryEntry[];
  historyIndex: number;

  // Node actions
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: (kind: WorkflowNodeData['kind'], position: { x: number; y: number }) => void;
  updateNodeData: (nodeId: string, data: Partial<WorkflowNodeData>) => void;
  deleteNode: (nodeId: string) => void;
  deleteEdge: (edgeId: string) => void;

  // History
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;

  // Meta
  updateMeta: (meta: Partial<WorkflowMeta>) => void;

  // Import/Export
  loadWorkflow: (nodes: WorkflowNode[], edges: WorkflowEdge[], meta?: Partial<WorkflowMeta>) => void;
  resetWorkflow: () => void;
}

// ─── Default Node Data Factories ──────────────────────────────────────────────

function createDefaultNodeData(kind: WorkflowNodeData['kind']): WorkflowNodeData {
  switch (kind) {
    case 'start':
      return { kind: 'start', title: 'Start', metadata: [] };
    case 'task':
      return {
        kind: 'task',
        title: 'New Task',
        description: '',
        assignee: '',
        dueDate: '',
        customFields: [],
      };
    case 'approval':
      return {
        kind: 'approval',
        title: 'Approval Required',
        approverRole: 'Manager',
        autoApproveThreshold: 0,
      };
    case 'automated':
      return {
        kind: 'automated',
        title: 'Automated Action',
        actionId: '',
        parameters: {},
      };
    case 'end':
      return { kind: 'end', message: 'Workflow completed', includeSummary: true };
  }
}

// ─── Store ────────────────────────────────────────────────────────────────────

const MAX_HISTORY = 50;

function snapshot(state: WorkflowState): HistoryEntry {
  return {
    nodes: JSON.parse(JSON.stringify(state.nodes)) as WorkflowNode[],
    edges: JSON.parse(JSON.stringify(state.edges)) as WorkflowEdge[],
  };
}

export const useWorkflowStore = create<WorkflowState>()(
  devtools(
    (set, get) => ({
      meta: {
        id: generateWorkflowId(),
        name: 'New Workflow',
        description: '',
      },
      nodes: [],
      edges: [],
      history: [{ nodes: [], edges: [] }],
      historyIndex: 0,

      onNodesChange: (changes) => {
        set((state) => ({
          nodes: applyNodeChanges(changes, state.nodes) as WorkflowNode[],
        }));
      },

      onEdgesChange: (changes) => {
        set((state) => ({
          edges: applyEdgeChanges(changes, state.edges),
        }));
      },

      onConnect: (connection) => {
        const state = get();
        const newEdges = addEdge(
          {
            ...connection,
            type: 'smoothstep',
            animated: true,
            style: { stroke: '#6366f1', strokeWidth: 2 },
          },
          state.edges
        );
        const snap = snapshot(state);
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(snap);
        set({
          edges: newEdges,
          history: newHistory.slice(-MAX_HISTORY),
          historyIndex: Math.min(newHistory.length - 1, MAX_HISTORY - 1),
        });
      },

      addNode: (kind, position) => {
        const state = get();
        const snap = snapshot(state);
        const id = generateId(kind);
        const newNode: WorkflowNode = {
          id,
          type: kind,
          position,
          data: createDefaultNodeData(kind),
        };
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(snap);
        set({
          nodes: [...state.nodes, newNode],
          history: newHistory.slice(-MAX_HISTORY),
          historyIndex: Math.min(newHistory.length - 1, MAX_HISTORY - 1),
        });
      },

      updateNodeData: (nodeId, data) => {
        set((state) => ({
          nodes: state.nodes.map((n) =>
            n.id === nodeId ? { ...n, data: { ...n.data, ...data } as WorkflowNodeData } : n
          ),
        }));
      },

      deleteNode: (nodeId) => {
        const state = get();
        const snap = snapshot(state);
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(snap);
        set({
          nodes: state.nodes.filter((n) => n.id !== nodeId),
          edges: state.edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
          history: newHistory.slice(-MAX_HISTORY),
          historyIndex: Math.min(newHistory.length - 1, MAX_HISTORY - 1),
        });
      },

      deleteEdge: (edgeId) => {
        set((state) => ({
          edges: state.edges.filter((e) => e.id !== edgeId),
        }));
      },

      undo: () => {
        const { history, historyIndex } = get();
        if (historyIndex <= 0) return;
        const entry = history[historyIndex - 1];
        set({
          nodes: entry.nodes,
          edges: entry.edges,
          historyIndex: historyIndex - 1,
        });
      },

      redo: () => {
        const { history, historyIndex } = get();
        if (historyIndex >= history.length - 1) return;
        const entry = history[historyIndex + 1];
        set({
          nodes: entry.nodes,
          edges: entry.edges,
          historyIndex: historyIndex + 1,
        });
      },

      canUndo: () => get().historyIndex > 0,
      canRedo: () => get().historyIndex < get().history.length - 1,

      updateMeta: (meta) => {
        set((state) => ({ meta: { ...state.meta, ...meta } }));
      },

      loadWorkflow: (nodes, edges, meta) => {
        set((state) => ({
          nodes,
          edges,
          meta: meta ? { ...state.meta, ...meta } : state.meta,
          history: [{ nodes, edges }],
          historyIndex: 0,
        }));
      },

      resetWorkflow: () => {
        set({
          nodes: [],
          edges: [],
          meta: {
            id: generateWorkflowId(),
            name: 'New Workflow',
            description: '',
          },
          history: [{ nodes: [], edges: [] }],
          historyIndex: 0,
        });
      },
    }),
    { name: 'WorkflowStore' }
  )
);
