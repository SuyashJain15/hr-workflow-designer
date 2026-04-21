import React from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import type { EndNodeData } from '@/types/nodes';
import { Flag } from 'lucide-react';
import { clsx } from 'clsx';

export const EndNode: React.FC<NodeProps<EndNodeData>> = ({ data, selected }) => {
  return (
    <div
      className={clsx(
        'relative min-w-[160px] rounded-xl border-2 transition-all duration-150',
        selected
          ? 'border-rose-400 shadow-lg shadow-rose-500/20'
          : 'border-rose-600/60 hover:border-rose-500'
      )}
      style={{ background: 'linear-gradient(135deg, #4c0519 0%, #881337 100%)' }}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-rose-400 !border-2 !border-surface-DEFAULT"
      />
      <div className="px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-rose-400/20 flex items-center justify-center flex-shrink-0">
            <Flag size={14} className="text-rose-400 fill-rose-400" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-rose-400/70">End</p>
            <p className="text-sm font-semibold text-white leading-tight truncate max-w-[120px]">
              {data.message || 'Complete'}
            </p>
          </div>
        </div>
        {data.includeSummary && (
          <span className="mt-2 inline-block text-[10px] text-rose-200/50">
            ✓ Summary included
          </span>
        )}
      </div>
    </div>
  );
};
