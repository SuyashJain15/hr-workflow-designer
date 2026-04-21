import { apiClient } from './api';
import type { AutomationAction } from '@/types/api';

export async function getAutomations(): Promise<AutomationAction[]> {
  const response = await apiClient.get<AutomationAction[]>('/automations');
  return response.data;
}
