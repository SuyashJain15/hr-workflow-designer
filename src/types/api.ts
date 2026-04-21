// ─── API Response Types ───────────────────────────────────────────────────────

export interface AutomationAction {
  id: string;
  label: string;
  params: string[];
}

export type SimulationStatus = 'success' | 'pending' | 'waiting' | 'failed' | 'skipped';

export interface SimulationStep {
  step: string;
  status: SimulationStatus;
  duration?: number;
  detail?: string;
}

export interface SimulationResponse {
  workflowId: string;
  executedAt: string;
  steps: SimulationStep[];
  summary: {
    total: number;
    success: number;
    pending: number;
    failed: number;
  };
}

export interface ApiError {
  message: string;
  code: string;
  status: number;
}
