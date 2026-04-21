import React, { useRef } from 'react';
import {
  Undo2, Redo2, Download, Upload, Trash2, Play, RefreshCw,
} from 'lucide-react';
import { useWorkflowStore } from '@/store/workflowStore';
import { useUIStore } from '@/store/uiStore';
import { serializeWorkflow } from '@/utils/graphUtils';
import type { WorkflowNode, WorkflowEdge } from '@/types/workflow';
import { clsx } from 'clsx';

// ─── Toolbar Button ───────────────────────────────────────────────────────────

const ToolbarBtn: React.FC<{
  onClick: () => void;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
  variant?: 'default' | 'danger' | 'primary';
}> = ({ onClick, disabled, title, children, variant = 'default' }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    title={title}
    className={clsx(
      'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 disabled:opacity-30 disabled:cursor-not-allowed active:scale-95',
      variant === 'default' && 'bg-surface-100 hover:bg-surface-200 text-slate-300',
      variant === 'danger' && 'bg-red-500/10 hover:bg-red-500/20 text-red-400',
      variant === 'primary' && 'bg-brand-600 hover:bg-brand-500 text-white'
    )}
  >
    {children}
  </button>
);

// ─── Canvas Toolbar ───────────────────────────────────────────────────────────

export const CanvasToolbar: React.FC = () => {
  const {
    meta, nodes, edges,
    undo, redo, canUndo, canRedo,
    resetWorkflow, loadWorkflow,
  } = useWorkflowStore();
  const { toggleSimulation, toggleExportModal } = useUIStore();
  const importRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const data = serializeWorkflow(nodes, edges, meta);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${meta.name.toLowerCase().replace(/\s+/g, '-')}.workflow.json`;
    a.click();
    URL.revokeObjectURL(url);
    toggleExportModal();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const json = JSON.parse(ev.target?.result as string) as {
          nodes: WorkflowNode[];
          edges: WorkflowEdge[];
          name?: string;
          description?: string;
          id?: string;
        };
        loadWorkflow(json.nodes ?? [], json.edges ?? [], {
          name: json.name,
          description: json.description,
          id: json.id,
        });
      } catch {
        alert('Invalid workflow JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <header className="flex items-center justify-between px-4 py-2 bg-surface-50 border-b border-surface-300 z-10">
      {/* Left: branding */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">HR</span>
          </div>
          <span className="font-semibold text-slate-200 text-sm">Workflow Designer</span>
        </div>
        <div className="w-px h-5 bg-surface-300" />
        <WorkflowNameEditor />
      </div>

      {/* Center: undo/redo */}
      <div className="flex items-center gap-1">
        <ToolbarBtn onClick={undo} disabled={!canUndo()} title="Undo (Ctrl+Z)">
          <Undo2 size={14} />
          <span className="hidden sm:inline">Undo</span>
        </ToolbarBtn>
        <ToolbarBtn onClick={redo} disabled={!canRedo()} title="Redo (Ctrl+Y)">
          <Redo2 size={14} />
          <span className="hidden sm:inline">Redo</span>
        </ToolbarBtn>
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-1.5">
        <ToolbarBtn onClick={() => resetWorkflow()} title="Reset canvas" variant="danger">
          <Trash2 size={14} />
          <span className="hidden sm:inline">Reset</span>
        </ToolbarBtn>
        <ToolbarBtn onClick={() => importRef.current?.click()} title="Import workflow JSON">
          <Upload size={14} />
          <span className="hidden sm:inline">Import</span>
        </ToolbarBtn>
        <ToolbarBtn onClick={handleExport} title="Export workflow JSON">
          <Download size={14} />
          <span className="hidden sm:inline">Export</span>
        </ToolbarBtn>
        <ToolbarBtn onClick={toggleSimulation} title="Run simulation" variant="primary">
          <Play size={14} />
          <span>Simulate</span>
        </ToolbarBtn>
        <input
          ref={importRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={handleImport}
        />
      </div>
    </header>
  );
};

// ─── Inline Workflow Name Editor ──────────────────────────────────────────────

const WorkflowNameEditor: React.FC = () => {
  const { meta, updateMeta } = useWorkflowStore();
  const [editing, setEditing] = React.useState(false);
  const [value, setValue] = React.useState(meta.name);

  React.useEffect(() => {
    setValue(meta.name);
  }, [meta.name]);

  const commit = () => {
    const trimmed = value.trim();
    if (trimmed) updateMeta({ name: trimmed });
    else setValue(meta.name);
    setEditing(false);
  };

  if (editing) {
    return (
      <input
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit();
          if (e.key === 'Escape') { setValue(meta.name); setEditing(false); }
        }}
        className="bg-surface-100 border border-brand-500 text-slate-200 text-sm rounded px-2 py-0.5 w-48 focus:outline-none"
      />
    );
  }

  return (
    <button
      onClick={() => setEditing(true)}
      className="text-sm text-slate-300 hover:text-white px-2 py-0.5 rounded hover:bg-surface-100 transition-colors flex items-center gap-1.5 group"
      title="Click to rename workflow"
    >
      {meta.name}
      <RefreshCw size={10} className="text-slate-500 group-hover:text-slate-300 transition-colors" />
    </button>
  );
};
