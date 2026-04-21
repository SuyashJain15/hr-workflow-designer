import React, { useEffect, useState, useCallback } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { FieldValues, SubmitHandler } from 'react-hook-form';
import { X, Plus, Trash2, ChevronDown } from 'lucide-react';
import { useWorkflowStore } from '@/store/workflowStore';
import { useUIStore } from '@/store/uiStore';
import { NODE_REGISTRY } from '@/components/nodes/registry';
import {
  startNodeSchema, taskNodeSchema, approvalNodeSchema, automatedNodeSchema, endNodeSchema,
} from '@/types/forms';
import type { StartNodeForm, TaskNodeForm, ApprovalNodeForm, AutomatedNodeForm, EndNodeForm } from '@/types/forms';
import { getAutomations } from '@/services/automationService';
import type { AutomationAction } from '@/types/api';
import type {
  StartNodeData, TaskNodeData, ApprovalNodeData, AutomatedNodeData, EndNodeData, WorkflowNodeData,
} from '@/types/nodes';
import { clsx } from 'clsx';

// ─── Field Components ─────────────────────────────────────────────────────────

const FormField: React.FC<{ label: string; error?: string; children: React.ReactNode }> = ({
  label, error, children,
}) => (
  <div className="space-y-1.5">
    <label className="label">{label}</label>
    {children}
    {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
  </div>
);

// ─── Key-Value Editor ─────────────────────────────────────────────────────────

const KeyValueEditor: React.FC<{
  name: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: any;
  label?: string;
}> = ({ name, control, label = 'Fields' }) => {
  const { fields, append, remove } = useFieldArray({ control, name });
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="label mb-0">{label}</label>
        <button
          type="button"
          onClick={() => append({ key: '', value: '' })}
          className="flex items-center gap-1 text-xs transition-colors"
          style={{ color: 'var(--color-brand-400)' }}
        >
          <Plus size={12} /> Add
        </button>
      </div>
      {fields.length === 0 && <p className="text-xs text-slate-500 italic py-1">No fields. Click Add.</p>}
      {fields.map((field, idx) => (
        <div key={field.id} className="flex gap-2 items-center">
          <Controller
            control={control}
            name={`${name}.${idx}.key`}
            render={({ field: f }) => <input {...f} placeholder="key" className="input-field flex-1 text-xs" />}
          />
          <Controller
            control={control}
            name={`${name}.${idx}.value`}
            render={({ field: f }) => <input {...f} placeholder="value" className="input-field flex-1 text-xs" />}
          />
          <button type="button" onClick={() => remove(idx)} className="text-slate-500 hover:text-red-400 transition-colors">
            <Trash2 size={13} />
          </button>
        </div>
      ))}
    </div>
  );
};

// ─── Generic typed form hook wrapper ─────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function useNodeForm<T extends FieldValues>(schema: any, defaults: Partial<T>) {
  return useForm<T>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema) as any,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    defaultValues: defaults as any,
  });
}

// ─── Node-Specific Form Panels ────────────────────────────────────────────────

const StartForm: React.FC<{ data: StartNodeData; onSave: (d: StartNodeForm) => void }> = ({ data, onSave }) => {
  const { register, control, handleSubmit, formState: { errors } } = useNodeForm(startNodeSchema, {
    title: data.title, metadata: data.metadata,
  });
  const submit: SubmitHandler<FieldValues> = (v) => onSave(v as StartNodeForm);
  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4 p-4">
      <FormField label="Title" error={(errors.title as { message?: string })?.message}>
        <input {...register('title')} className="input-field" placeholder="Start" />
      </FormField>
      <KeyValueEditor name="metadata" control={control} label="Metadata" />
      <button type="submit" className="btn-primary w-full justify-center">Save Changes</button>
    </form>
  );
};

const TaskForm: React.FC<{ data: TaskNodeData; onSave: (d: TaskNodeForm) => void }> = ({ data, onSave }) => {
  const { register, control, handleSubmit, formState: { errors } } = useNodeForm(taskNodeSchema, {
    title: data.title, description: data.description,
    assignee: data.assignee, dueDate: data.dueDate, customFields: data.customFields,
  });
  const submit: SubmitHandler<FieldValues> = (v) => onSave(v as TaskNodeForm);
  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4 p-4">
      <FormField label="Title *" error={(errors.title as { message?: string })?.message}>
        <input {...register('title')} className="input-field" placeholder="Task title" />
      </FormField>
      <FormField label="Description">
        <textarea {...register('description')} className="input-field resize-none h-20" placeholder="Optional description" />
      </FormField>
      <FormField label="Assignee">
        <input {...register('assignee')} className="input-field" placeholder="e.g. HR Manager" />
      </FormField>
      <FormField label="Due Date">
        <input {...register('dueDate')} type="date" className="input-field" />
      </FormField>
      <KeyValueEditor name="customFields" control={control} label="Custom Fields" />
      <button type="submit" className="btn-primary w-full justify-center">Save Changes</button>
    </form>
  );
};

const ApprovalForm: React.FC<{ data: ApprovalNodeData; onSave: (d: ApprovalNodeForm) => void }> = ({ data, onSave }) => {
  const { register, handleSubmit, formState: { errors } } = useNodeForm(approvalNodeSchema, {
    title: data.title, approverRole: data.approverRole, autoApproveThreshold: data.autoApproveThreshold,
  });
  const submit: SubmitHandler<FieldValues> = (v) => onSave(v as ApprovalNodeForm);
  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4 p-4">
      <FormField label="Title *" error={(errors.title as { message?: string })?.message}>
        <input {...register('title')} className="input-field" placeholder="Approval title" />
      </FormField>
      <FormField label="Approver Role *" error={(errors.approverRole as { message?: string })?.message}>
        <input {...register('approverRole')} className="input-field" placeholder="e.g. Manager, HR Lead" />
      </FormField>
      <FormField label="Auto-Approve Threshold (%)">
        <input {...register('autoApproveThreshold')} type="number" min={0} max={100} className="input-field" placeholder="0 = disabled" />
      </FormField>
      <button type="submit" className="btn-primary w-full justify-center">Save Changes</button>
    </form>
  );
};

const AutomatedForm: React.FC<{
  data: AutomatedNodeData; onSave: (d: AutomatedNodeForm) => void; automations: AutomationAction[];
}> = ({ data, onSave, automations }) => {
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useNodeForm(automatedNodeSchema, {
    title: data.title, actionId: data.actionId, parameters: data.parameters,
  });
  const selectedActionId = watch('actionId') as string;
  const selectedAction = automations.find((a) => a.id === selectedActionId);
  const submit: SubmitHandler<FieldValues> = (v) => onSave(v as AutomatedNodeForm);

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4 p-4">
      <FormField label="Title *" error={(errors.title as { message?: string })?.message}>
        <input {...register('title')} className="input-field" placeholder="Automation title" />
      </FormField>
      <FormField label="Action *" error={(errors.actionId as { message?: string })?.message}>
        <div className="relative">
          <select
            {...register('actionId')}
            className="input-field appearance-none pr-8"
            onChange={(e) => { setValue('actionId', e.target.value); setValue('parameters', {}); }}
          >
            <option value="">Select an action...</option>
            {automations.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
          </select>
          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>
      </FormField>
      {selectedAction && selectedAction.params.length > 0 && (
        <div className="space-y-3 rounded-lg p-3" style={{ backgroundColor: 'var(--color-surface-100)' }}>
          <p className="label mb-2">Action Parameters</p>
          {selectedAction.params.map((param) => (
            <FormField key={param} label={param}>
              <input {...register(`parameters.${param}`)} className="input-field" placeholder={`Enter ${param}...`} />
            </FormField>
          ))}
        </div>
      )}
      <button type="submit" className="btn-primary w-full justify-center">Save Changes</button>
    </form>
  );
};

const EndForm: React.FC<{ data: EndNodeData; onSave: (d: EndNodeForm) => void }> = ({ data, onSave }) => {
  const { register, handleSubmit } = useNodeForm(endNodeSchema, {
    message: data.message, includeSummary: data.includeSummary,
  });
  const submit: SubmitHandler<FieldValues> = (v) => onSave(v as EndNodeForm);
  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4 p-4">
      <FormField label="Completion Message">
        <textarea {...register('message')} className="input-field resize-none h-20" placeholder="Workflow completed" />
      </FormField>
      <div className="flex items-center gap-3">
        <input {...register('includeSummary')} type="checkbox" id="includeSummary" className="w-4 h-4 rounded" />
        <label htmlFor="includeSummary" className="text-sm text-slate-300 cursor-pointer">Include execution summary</label>
      </div>
      <button type="submit" className="btn-primary w-full justify-center">Save Changes</button>
    </form>
  );
};

// ─── Dynamic Form Renderer ────────────────────────────────────────────────────

const DynamicFormRenderer: React.FC<{
  nodeId: string;
  data: WorkflowNodeData;
  onSave: (d: WorkflowNodeData) => void;
  automations: AutomationAction[];
}> = ({ nodeId, data, onSave, automations }) => {
  switch (data.kind) {
    case 'start':
      return <StartForm key={nodeId} data={data} onSave={(v) => onSave({ ...v, kind: 'start' })} />;
    case 'task':
      return <TaskForm key={nodeId} data={data} onSave={(v) => onSave({ ...v, kind: 'task' })} />;
    case 'approval':
      return <ApprovalForm key={nodeId} data={data} onSave={(v) => onSave({ ...v, kind: 'approval' })} />;
    case 'automated':
      return (
        <AutomatedForm
          key={nodeId}
          data={data}
          onSave={(v) => onSave({ ...v, kind: 'automated', parameters: v.parameters as Record<string, string> })}
          automations={automations}
        />
      );
    case 'end':
      return <EndForm key={nodeId} data={data} onSave={(v) => onSave({ ...v, kind: 'end' })} />;
  }
};

// ─── Node Config Panel ────────────────────────────────────────────────────────

export const NodeConfigPanel: React.FC = () => {
  const { selectedNodeId, setSelectedNodeId } = useUIStore();
  const { nodes, updateNodeData, deleteNode } = useWorkflowStore();
  const [automations, setAutomations] = useState<AutomationAction[]>([]);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);
  const entry = selectedNode ? NODE_REGISTRY[selectedNode.data.kind] : null;
  const Icon = entry?.icon;

  useEffect(() => {
    getAutomations().then(setAutomations).catch(() => setAutomations([]));
  }, []);

  const handleSave = useCallback(
    (data: WorkflowNodeData) => {
      if (selectedNodeId) updateNodeData(selectedNodeId, data);
    },
    [selectedNodeId, updateNodeData]
  );

  const handleDelete = useCallback(() => {
    if (selectedNodeId) {
      deleteNode(selectedNodeId);
      setSelectedNodeId(null);
    }
  }, [selectedNodeId, deleteNode, setSelectedNodeId]);

  if (!selectedNode || !entry) return null;

  return (
    <aside
      className="w-80 flex-shrink-0 border-l flex flex-col overflow-hidden"
      style={{
        backgroundColor: 'var(--color-surface-50)',
        borderColor: 'var(--color-surface-300)',
        animation: 'slideInRight 0.25s ease-out',
      }}
    >
      <div className="panel-header">
        <div className="flex items-center gap-2">
          {Icon && (
            <div className={clsx('w-7 h-7 rounded-lg flex items-center justify-center', entry.bgColor)}>
              <Icon size={14} className={entry.color} />
            </div>
          )}
          <div>
            <h3 className="text-sm font-semibold text-slate-200">{entry.label} Config</h3>
            <p className="text-[10px] text-slate-500 truncate max-w-[140px]">{selectedNode.id}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handleDelete}
            className="p-1.5 rounded hover:bg-red-500/10 text-slate-500 hover:text-red-400 transition-colors"
            title="Delete node"
          >
            <Trash2 size={14} />
          </button>
          <button
            onClick={() => setSelectedNodeId(null)}
            className="p-1.5 rounded text-slate-500 hover:text-slate-200 transition-colors"
            title="Close panel"
          >
            <X size={14} />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        <DynamicFormRenderer
          nodeId={selectedNode.id}
          data={selectedNode.data}
          onSave={handleSave}
          automations={automations}
        />
      </div>
    </aside>
  );
};
