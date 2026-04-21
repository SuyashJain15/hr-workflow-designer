import React, { useState, useCallback } from 'react';
import {
  X, Play, AlertCircle, CheckCircle2, Clock, Loader2,
  ChevronDown, ChevronUp, AlertTriangle,
} from 'lucide-react';
import { useWorkflowStore } from '@/store/workflowStore';
import { useUIStore } from '@/store/uiStore';
import { validateWorkflow } from '@/utils/graphUtils';
import { runSimulation } from '@/services/simulationService';
import type { SimulationResponse, SimulationStatus } from '@/types/api';
import type { WorkflowValidationIssue } from '@/types/workflow';
import { clsx } from 'clsx';

// ─── Status Config ────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<SimulationStatus, { icon: React.FC<{ size?: number; className?: string }>; color: string; label: string }> = {
  success: { icon: CheckCircle2, color: 'text-emerald-400', label: 'Success' },
  pending: { icon: Clock, color: 'text-blue-400', label: 'Pending' },
  waiting: { icon: Loader2, color: 'text-amber-400', label: 'Waiting' },
  failed: { icon: AlertCircle, color: 'text-red-400', label: 'Failed' },
  skipped: { icon: ChevronDown, color: 'text-slate-500', label: 'Skipped' },
};

// ─── Validation Badge ─────────────────────────────────────────────────────────

const ValidationIssue: React.FC<{ issue: WorkflowValidationIssue }> = ({ issue }) => (
  <div
    className={clsx(
      'flex items-start gap-2 text-xs px-3 py-2 rounded-lg',
      issue.severity === 'error' && 'bg-red-500/10 text-red-300 border border-red-500/20',
      issue.severity === 'warning' && 'bg-amber-500/10 text-amber-300 border border-amber-500/20',
      issue.severity === 'info' && 'bg-blue-500/10 text-blue-300 border border-blue-500/20'
    )}
  >
    <AlertTriangle size={12} className="flex-shrink-0 mt-0.5" />
    <span>{issue.message}</span>
  </div>
);

// ─── Simulation Step ──────────────────────────────────────────────────────────

const SimulationStepItem: React.FC<{
  step: SimulationResponse['steps'][0];
  index: number;
  isLast: boolean;
}> = ({ step, index, isLast }) => {
  const config = STATUS_CONFIG[step.status];
  const Icon = config.icon;

  return (
    <div className="flex gap-3 animate-fade-in" style={{ animationDelay: `${index * 60}ms` }}>
      {/* Timeline line */}
      <div className="flex flex-col items-center">
        <div className={clsx('w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 border', {
          'bg-emerald-500/10 border-emerald-500/30': step.status === 'success',
          'bg-blue-500/10 border-blue-500/30': step.status === 'pending',
          'bg-amber-500/10 border-amber-500/30': step.status === 'waiting',
          'bg-red-500/10 border-red-500/30': step.status === 'failed',
          'bg-surface-100 border-surface-300': step.status === 'skipped',
        })}>
          <Icon size={13} className={clsx(config.color, step.status === 'waiting' && 'animate-spin')} />
        </div>
        {!isLast && <div className="w-px flex-1 bg-surface-300 mt-1 mb-1" />}
      </div>

      {/* Content */}
      <div className="pb-4 flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium text-slate-200 truncate">{step.step}</p>
          <div className="flex items-center gap-2 flex-shrink-0">
            {step.duration && (
              <span className="text-[10px] text-slate-500">{step.duration}ms</span>
            )}
            <span className={clsx('badge text-[10px]', {
              'bg-emerald-500/10 text-emerald-400': step.status === 'success',
              'bg-blue-500/10 text-blue-400': step.status === 'pending',
              'bg-amber-500/10 text-amber-400': step.status === 'waiting',
              'bg-red-500/10 text-red-400': step.status === 'failed',
              'bg-surface-100 text-slate-500': step.status === 'skipped',
            })}>
              {config.label}
            </span>
          </div>
        </div>
        {step.detail && (
          <p className="text-[11px] text-slate-500 mt-0.5">{step.detail}</p>
        )}
      </div>
    </div>
  );
};

// ─── Simulation Panel ─────────────────────────────────────────────────────────

export const SimulationPanel: React.FC = () => {
  const { nodes, edges, meta } = useWorkflowStore();
  const { isSimulationOpen, setSimulationOpen } = useUIStore();
  const [simResult, setSimResult] = useState<SimulationResponse | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const validation = validateWorkflow(nodes, edges);

  const handleRun = useCallback(async () => {
    if (!validation.isValid) return;
    setIsRunning(true);
    setError(null);
    setSimResult(null);
    try {
      const result = await runSimulation({ id: meta.id, name: meta.name, nodes, edges });
      setSimResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Simulation failed');
    } finally {
      setIsRunning(false);
    }
  }, [nodes, edges, meta, validation.isValid]);

  if (!isSimulationOpen) return null;

  return (
    <div className="absolute bottom-0 left-0 right-0 z-20 bg-surface-50 border-t border-surface-300 animate-slide-up shadow-2xl">
      {/* Panel Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-surface-300">
        <div className="flex items-center gap-3">
          <Play size={15} className="text-brand-400" />
          <span className="font-semibold text-sm text-slate-200">Workflow Simulation Sandbox</span>
          {simResult && (
            <div className="flex items-center gap-2">
              <span className="badge bg-emerald-500/10 text-emerald-400">
                {simResult.summary.success}/{simResult.summary.total} success
              </span>
              {simResult.summary.pending > 0 && (
                <span className="badge bg-blue-500/10 text-blue-400">
                  {simResult.summary.pending} pending
                </span>
              )}
              {simResult.summary.failed > 0 && (
                <span className="badge bg-red-500/10 text-red-400">
                  {simResult.summary.failed} failed
                </span>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleRun}
            disabled={isRunning || !validation.isValid}
            className="btn-primary py-1.5 text-xs"
          >
            {isRunning ? (
              <><Loader2 size={12} className="animate-spin" /> Running...</>
            ) : (
              <><Play size={12} /> Run Simulation</>
            )}
          </button>
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1.5 rounded hover:bg-surface-100 text-slate-500 hover:text-slate-200 transition-colors"
          >
            {isCollapsed ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          <button
            onClick={() => setSimulationOpen(false)}
            className="p-1.5 rounded hover:bg-surface-100 text-slate-500 hover:text-slate-200 transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {!isCollapsed && (
        <div className="flex gap-0 max-h-72 overflow-hidden">
          {/* Validation Panel */}
          <div className="w-80 flex-shrink-0 border-r border-surface-300 overflow-y-auto">
            <div className="px-4 py-3">
              <div className="flex items-center gap-2 mb-3">
                {validation.isValid ? (
                  <CheckCircle2 size={14} className="text-emerald-400" />
                ) : (
                  <AlertCircle size={14} className="text-red-400" />
                )}
                <span className="text-xs font-semibold text-slate-300">
                  Validation {validation.isValid ? 'Passed' : 'Failed'}
                </span>
              </div>
              {validation.issues.length === 0 ? (
                <p className="text-xs text-slate-500 italic">No issues found. Ready to simulate.</p>
              ) : (
                <div className="space-y-2">
                  {validation.issues.map((issue, i) => (
                    <ValidationIssue key={i} issue={issue} />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Execution Log */}
          <div className="flex-1 overflow-y-auto px-4 py-3">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 text-sm text-red-300 mb-3">
                {error}
              </div>
            )}
            {isRunning && (
              <div className="flex items-center gap-2 text-sm text-slate-400 animate-pulse">
                <Loader2 size={14} className="animate-spin text-brand-400" />
                Executing workflow simulation...
              </div>
            )}
            {simResult && !isRunning && (
              <div className="space-y-0">
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-3">
                  Execution Timeline · {new Date(simResult.executedAt).toLocaleTimeString()}
                </p>
                {simResult.steps.map((step, i) => (
                  <SimulationStepItem
                    key={i}
                    step={step}
                    index={i}
                    isLast={i === simResult.steps.length - 1}
                  />
                ))}
              </div>
            )}
            {!simResult && !isRunning && !error && (
              <p className="text-xs text-slate-500 italic">
                Click "Run Simulation" to execute the workflow and see the step-by-step log here.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
