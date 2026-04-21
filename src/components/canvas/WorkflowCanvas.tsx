import React, { useCallback, useRef } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  type ReactFlowInstance,
  Panel,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useWorkflowStore } from '@/store/workflowStore';
import { useUIStore } from '@/store/uiStore';
import { reactFlowNodeTypes } from '@/components/nodes/registry';
import type { WorkflowNodeData, NodeKind } from '@/types/nodes';

// ─── Canvas Component ──────────────────────────────────────────────────────────

export const WorkflowCanvas: React.FC = () => {
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect, addNode } =
    useWorkflowStore();
  const { setSelectedNodeId } = useUIStore();
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const reactFlowInstanceRef = useRef<ReactFlowInstance | null>(null);

  const onInit = useCallback((instance: ReactFlowInstance) => {
    reactFlowInstanceRef.current = instance;
  }, []);

  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const kind = e.dataTransfer.getData('application/reactflow-kind') as NodeKind;
      if (!kind || !reactFlowWrapper.current || !reactFlowInstanceRef.current) return;

      const bounds = reactFlowWrapper.current.getBoundingClientRect();
      const position = reactFlowInstanceRef.current.project({
        x: e.clientX - bounds.left,
        y: e.clientY - bounds.top,
      });

      addNode(kind, position);
    },
    [addNode]
  );

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: { id: string; data: WorkflowNodeData }) => {
      setSelectedNodeId(node.id);
    },
    [setSelectedNodeId]
  );

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, [setSelectedNodeId]);

  return (
    <div ref={reactFlowWrapper} className="w-full h-full" onDragOver={onDragOver} onDrop={onDrop}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={onInit}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={reactFlowNodeTypes}
        fitView
        snapToGrid
        snapGrid={[16, 16]}
        deleteKeyCode={['Backspace', 'Delete']}
        minZoom={0.3}
        maxZoom={2}
        defaultEdgeOptions={{
          type: 'smoothstep',
          animated: true,
          style: { stroke: '#6366f1', strokeWidth: 2 },
        }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1}
          color="#2a2f45"
        />
        <Controls className="!bottom-4 !left-4" />
        <MiniMap
          className="!bottom-4 !right-4"
          nodeColor={(node) => {
            const kindColors: Record<string, string> = {
              start: '#10b981',
              task: '#3b82f6',
              approval: '#f59e0b',
              automated: '#a855f7',
              end: '#f43f5e',
            };
            return kindColors[node.type ?? 'task'] ?? '#6366f1';
          }}
          maskColor="rgba(15, 17, 23, 0.7)"
        />
        <Panel position="top-center">
          <div className="bg-surface-50/80 backdrop-blur-sm border border-surface-300 rounded-lg px-4 py-1.5 text-xs text-slate-400">
            Drag nodes from the palette • Connect handles • Click to configure
          </div>
        </Panel>
      </ReactFlow>
    </div>
  );
};
