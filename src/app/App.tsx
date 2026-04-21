import React from 'react';
import { CanvasToolbar } from '@/components/canvas/CanvasToolbar';
import { WorkflowCanvas } from '@/components/canvas/WorkflowCanvas';
import { NodePalette } from '@/components/sidebar/NodePalette';
import { NodeConfigPanel } from '@/components/panels/NodeConfigPanel';
import { SimulationPanel } from '@/components/panels/SimulationPanel';
import { useUIStore } from '@/store/uiStore';

export const App: React.FC = () => {
  const { isSimulationOpen } = useUIStore();

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-surface-DEFAULT">
      {/* Top toolbar */}
      <CanvasToolbar />

      {/* Main layout */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Left: Node Palette */}
        <NodePalette />

        {/* Center: Canvas */}
        <main
          className="flex-1 relative overflow-hidden"
          style={{ paddingBottom: isSimulationOpen ? '288px' : '0' }}
        >
          <WorkflowCanvas />
        </main>

        {/* Right: Config Panel */}
        <NodeConfigPanel />

        {/* Overlay: Simulation Panel (sticks to bottom) */}
        <SimulationPanel />
      </div>
    </div>
  );
};
