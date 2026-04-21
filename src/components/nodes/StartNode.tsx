import React from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import type { StartNodeData } from '@/types/nodes';
import { Play } from 'lucide-react';
import { clsx } from 'clsx';

export const StartNode: React.FC<NodeProps<StartNodeData>> = ({ data, selected }) => {
  return (
    <div
      className={clsx(
        'relative min-w-[160px] rounded-xl border-2 transition-all duration-150',
        selected
          ? 'border-emerald-400 shadow-lg shadow-emerald-500/20'
          : 'border-emerald-600/60 hover:border-emerald-500'
      )}
      style={{ background: 'linear-gradient(135deg, #064e3b 0%, #065f46 100%)' }}
    >
      <div className="flex items-center gap-2 px-4 py-3">
        <div className="flex-shrink-0 w-7 h-7 rounded-full bg-emerald-400/20 flex items-center justify-center">
          <Play size={14} className="text-emerald-400 fill-emerald-400" />
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-emerald-400/70">
            Start
          </p>
          <p className="text-sm font-semibold text-white leading-tight">{data.title}</p>
        </div>
      </div>
      {data.metadata.length > 0 && (
        <div className="px-4 pb-2">
          {data.metadata.slice(0, 2).map((m, i) => (
            <p key={i} className="text-[10px] text-emerald-200/60 truncate">
              {m.key}: {m.value}
            </p>
          ))}
        </div>
      )}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !bg-emerald-400 !border-2 !border-surface-DEFAULT"
      />
    </div>
  );
};
