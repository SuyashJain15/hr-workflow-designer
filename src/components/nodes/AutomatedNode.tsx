import React from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import type { AutomatedNodeData } from '@/types/nodes';
import { Zap } from 'lucide-react';
import { clsx } from 'clsx';

export const AutomatedNode: React.FC<NodeProps<AutomatedNodeData>> = ({ data, selected }) => {
  return (
    <div
      className={clsx(
        'relative min-w-[190px] rounded-xl border-2 transition-all duration-150',
        selected
          ? 'border-purple-400 shadow-lg shadow-purple-500/20'
          : 'border-purple-600/60 hover:border-purple-500'
      )}
      style={{ background: 'linear-gradient(135deg, #2e1065 0%, #4c1d95 100%)' }}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-purple-400 !border-2 !border-surface-DEFAULT"
      />
      <div className="px-4 py-3">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 rounded-lg bg-purple-400/20 flex items-center justify-center flex-shrink-0">
            <Zap size={14} className="text-purple-400 fill-purple-400" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-purple-400/70">
              Automated
            </p>
            <p className="text-sm font-semibold text-white leading-tight">{data.title}</p>
          </div>
        </div>
        {data.actionId && (
          <span className="text-[10px] text-purple-200/60 bg-purple-900/40 px-2 py-0.5 rounded-full inline-block mt-1">
            {data.actionId}
          </span>
        )}
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !bg-purple-400 !border-2 !border-surface-DEFAULT"
      />
    </div>
  );
};
