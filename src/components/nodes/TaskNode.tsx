import React from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import type { TaskNodeData } from '@/types/nodes';
import { CheckSquare, Calendar, User } from 'lucide-react';
import { clsx } from 'clsx';

export const TaskNode: React.FC<NodeProps<TaskNodeData>> = ({ data, selected }) => {
  return (
    <div
      className={clsx(
        'relative min-w-[200px] rounded-xl border-2 transition-all duration-150',
        selected
          ? 'border-blue-400 shadow-lg shadow-blue-500/20'
          : 'border-blue-600/60 hover:border-blue-500'
      )}
      style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #1e40af20 100%)', backgroundColor: '#1e293b' }}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-blue-400 !border-2 !border-surface-DEFAULT"
      />
      <div className="px-4 py-3">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-7 h-7 rounded-lg bg-blue-500/20 flex items-center justify-center flex-shrink-0">
            <CheckSquare size={14} className="text-blue-400" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-blue-400/70">Task</p>
            <p className="text-sm font-semibold text-white leading-tight">{data.title}</p>
          </div>
        </div>
        {data.description && (
          <p className="text-[11px] text-slate-400 mb-2 line-clamp-2">{data.description}</p>
        )}
        <div className="flex flex-wrap gap-2 mt-1">
          {data.assignee && (
            <span className="flex items-center gap-1 text-[10px] text-blue-300/70 bg-blue-500/10 px-2 py-0.5 rounded-full">
              <User size={10} /> {data.assignee}
            </span>
          )}
          {data.dueDate && (
            <span className="flex items-center gap-1 text-[10px] text-slate-400 bg-slate-700/50 px-2 py-0.5 rounded-full">
              <Calendar size={10} /> {data.dueDate}
            </span>
          )}
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !bg-blue-400 !border-2 !border-surface-DEFAULT"
      />
    </div>
  );
};
