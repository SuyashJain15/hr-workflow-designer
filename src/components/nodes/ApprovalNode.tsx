import React from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import type { ApprovalNodeData } from '@/types/nodes';
import { ShieldCheck } from 'lucide-react';
import { clsx } from 'clsx';

export const ApprovalNode: React.FC<NodeProps<ApprovalNodeData>> = ({ data, selected }) => {
  return (
    <div
      className={clsx(
        'relative min-w-[190px] rounded-xl border-2 transition-all duration-150',
        selected
          ? 'border-amber-400 shadow-lg shadow-amber-500/20'
          : 'border-amber-600/60 hover:border-amber-500'
      )}
      style={{ background: 'linear-gradient(135deg, #451a03 0%, #78350f 100%)' }}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-amber-400 !border-2 !border-surface-DEFAULT"
      />
      <div className="px-4 py-3">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 rounded-lg bg-amber-400/20 flex items-center justify-center flex-shrink-0">
            <ShieldCheck size={14} className="text-amber-400" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-amber-400/70">
              Approval
            </p>
            <p className="text-sm font-semibold text-white leading-tight">{data.title}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-[10px] text-amber-200/60 bg-amber-900/40 px-2 py-0.5 rounded-full">
            {data.approverRole}
          </span>
          {data.autoApproveThreshold > 0 && (
            <span className="text-[10px] text-slate-400">
              Auto ≥ {data.autoApproveThreshold}%
            </span>
          )}
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !bg-amber-400 !border-2 !border-surface-DEFAULT"
      />
    </div>
  );
};
