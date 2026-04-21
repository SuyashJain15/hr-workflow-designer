import { z } from 'zod';

// ─── Shared Schemas ───────────────────────────────────────────────────────────

export const keyValuePairSchema = z.object({
  key: z.string().min(1, 'Key is required'),
  value: z.string(),
});

// ─── Node Form Schemas (no `kind` field — that's managed by the store) ────────

export const startNodeSchema = z.object({
  title: z.string().min(1, 'Title is required').max(80),
  metadata: z.array(keyValuePairSchema).default([]),
});

export const taskNodeSchema = z.object({
  title: z.string().min(1, 'Title is required').max(80),
  description: z.string().max(500).default(''),
  assignee: z.string().max(80).default(''),
  dueDate: z.string().default(''),
  customFields: z.array(keyValuePairSchema).default([]),
});

export const approvalNodeSchema = z.object({
  title: z.string().min(1, 'Title is required').max(80),
  approverRole: z.string().min(1, 'Approver role is required'),
  autoApproveThreshold: z.preprocess(
    (v) => (v === '' || v === undefined || v === null ? 0 : Number(v)),
    z.number().min(0).max(100)
  ),
});

export const automatedNodeSchema = z.object({
  title: z.string().min(1, 'Title is required').max(80),
  actionId: z.string().min(1, 'Action is required'),
  parameters: z.record(z.string(), z.string()).default({}),
});

export const endNodeSchema = z.object({
  message: z.string().max(300).default('Workflow completed'),
  includeSummary: z.boolean().default(true),
});

// ─── Inferred Types ───────────────────────────────────────────────────────────

export type StartNodeForm = z.infer<typeof startNodeSchema>;
export type TaskNodeForm = z.infer<typeof taskNodeSchema>;
export type ApprovalNodeForm = z.infer<typeof approvalNodeSchema>;
export type AutomatedNodeForm = z.infer<typeof automatedNodeSchema>;
export type EndNodeForm = z.infer<typeof endNodeSchema>;

// ─── Schema Map ───────────────────────────────────────────────────────────────

export const nodeSchemaMap = {
  start: startNodeSchema,
  task: taskNodeSchema,
  approval: approvalNodeSchema,
  automated: automatedNodeSchema,
  end: endNodeSchema,
} as const;
