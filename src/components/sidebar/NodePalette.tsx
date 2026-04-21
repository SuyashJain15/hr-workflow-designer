import React, { useCallback } from 'react';
import { NODE_REGISTRY, NODE_KINDS } from '@/components/nodes/registry';
import type { NodeKind } from '@/types/nodes';

// ─── Palette Item ─────────────────────────────────────────────────────────────

const PaletteItem: React.FC<{ kind: NodeKind }> = ({ kind }) => {
  const entry = NODE_REGISTRY[kind];
  const Icon = entry.icon;

  const onDragStart = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.dataTransfer.setData('application/reactflow-kind', kind);
      e.dataTransfer.effectAllowed = 'move';
    },
    [kind]
  );

  return (
    <div
      draggable
      onDragStart={onDragStart}
      className={`
        flex items-center gap-3 p-3 rounded-lg border cursor-grab active:cursor-grabbing
        ${entry.bgColor} ${entry.borderColor}
        hover:brightness-125 transition-all duration-150 select-none
        group
      `}
      title={`Drag to add ${entry.label} node`}
    >
      <div className={`w-8 h-8 rounded-lg bg-black/20 flex items-center justify-center flex-shrink-0`}>
        <Icon size={16} className={entry.color} />
      </div>
      <div>
        <p className={`text-sm font-medium ${entry.color}`}>{entry.label}</p>
        <p className="text-[10px] text-slate-500 group-hover:text-slate-400 transition-colors">
          {entry.description}
        </p>
      </div>
    </div>
  );
};

// ─── Node Palette ─────────────────────────────────────────────────────────────

export const NodePalette: React.FC = () => {
  return (
    <aside className="w-64 flex-shrink-0 bg-surface-50 border-r border-surface-300 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="panel-header">
        <div>
          <h2 className="text-sm font-semibold text-slate-200">Node Palette</h2>
          <p className="text-[10px] text-slate-500 mt-0.5">Drag nodes onto the canvas</p>
        </div>
      </div>

      {/* Node list */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest px-1 mb-1">
          Flow Nodes
        </p>
        {NODE_KINDS.map((kind) => (
          <PaletteItem key={kind} kind={kind} />
        ))}
      </div>

      {/* Templates section */}
      <div className="border-t border-surface-300 p-3">
        <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-2">
          Quick Templates
        </p>
        <div className="space-y-1">
          {['Employee Onboarding', 'Leave Approval', 'Doc Verification'].map((t) => (
            <button
              key={t}
              className="w-full text-left text-[11px] text-slate-400 hover:text-slate-200 px-2 py-1.5 rounded hover:bg-surface-100 transition-colors"
            >
              {t}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
};
