import { apiClient } from './api';
import type { SimulationResponse } from '@/types/api';
import type { WorkflowNode, WorkflowEdge } from '@/types/workflow';

export interface SimulationRequest {
  id: string;
  name: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export async function runSimulation(payload: SimulationRequest): Promise<SimulationResponse> {
  const response = await apiClient.post<SimulationResponse>('/simulate', payload);
  return response.data;
}
