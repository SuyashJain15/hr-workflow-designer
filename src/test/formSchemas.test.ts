import { describe, it, expect } from 'vitest';
import { nodeSchemaMap } from '@/types/forms';

describe('Form Schemas', () => {
  describe('startNodeSchema', () => {
    it('validates with required title', () => {
      const result = nodeSchemaMap.start.safeParse({ title: 'Start', metadata: [] });
      expect(result.success).toBe(true);
    });

    it('fails when title is empty', () => {
      const result = nodeSchemaMap.start.safeParse({ title: '', metadata: [] });
      expect(result.success).toBe(false);
    });
  });

  describe('taskNodeSchema', () => {
    it('validates full task node', () => {
      const result = nodeSchemaMap.task.safeParse({
        title: 'Review Documents',
        description: 'Review uploaded documents',
        assignee: 'HR Manager',
        dueDate: '2026-05-01',
        customFields: [{ key: 'priority', value: 'high' }],
      });
      expect(result.success).toBe(true);
    });

    it('fails when title is missing', () => {
      const result = nodeSchemaMap.task.safeParse({ title: '' });
      expect(result.success).toBe(false);
    });
  });

  describe('approvalNodeSchema', () => {
    it('validates with valid threshold', () => {
      const result = nodeSchemaMap.approval.safeParse({
        title: 'Manager Approval',
        approverRole: 'Manager',
        autoApproveThreshold: 80,
      });
      expect(result.success).toBe(true);
    });

    it('fails when threshold exceeds 100', () => {
      const result = nodeSchemaMap.approval.safeParse({
        title: 'Approval',
        approverRole: 'Manager',
        autoApproveThreshold: 150,
      });
      expect(result.success).toBe(false);
    });
  });

  describe('automatedNodeSchema', () => {
    it('validates with action selected', () => {
      const result = nodeSchemaMap.automated.safeParse({
        title: 'Send Welcome Email',
        actionId: 'send_email',
        parameters: { to: 'hr@example.com', subject: 'Welcome' },
      });
      expect(result.success).toBe(true);
    });

    it('fails when actionId is empty', () => {
      const result = nodeSchemaMap.automated.safeParse({
        title: 'Action',
        actionId: '',
        parameters: {},
      });
      expect(result.success).toBe(false);
    });
  });

  describe('endNodeSchema', () => {
    it('accepts default values', () => {
      const result = nodeSchemaMap.end.safeParse({
        message: 'Done',
        includeSummary: true,
      });
      expect(result.success).toBe(true);
    });
  });
});
