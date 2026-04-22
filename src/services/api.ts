import axios from 'axios';
import type { AutomationAction, SimulationResponse } from '@/types/api';
import type { WorkflowNode, WorkflowEdge } from '@/types/workflow';

// ─── Axios Instance ───────────────────────────────────────────────────────────

export const apiClient = axios.create({
  baseURL: '/api',
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Mock Automations Data ────────────────────────────────────────────────────

const MOCK_AUTOMATIONS: AutomationAction[] = [
  { id: 'send_email', label: 'Send Email', params: ['to', 'subject', 'body'] },
  { id: 'generate_doc', label: 'Generate Document', params: ['template', 'recipient'] },
  { id: 'slack_notify', label: 'Send Slack Notification', params: ['channel', 'message'] },
  { id: 'create_ticket', label: 'Create HR Ticket', params: ['category', 'priority', 'description'] },
  { id: 'update_hris', label: 'Update HRIS Record', params: ['employeeId', 'field', 'value'] },
  { id: 'schedule_meeting', label: 'Schedule Meeting', params: ['attendees', 'title', 'duration'] },
];

// ─── Mock Interceptors ────────────────────────────────────────────────────────



// Override all requests with mock responses
apiClient.interceptors.request.use(async (config) => {
  const url = config.url ?? '';
  const method = (config.method ?? 'get').toLowerCase();

  // Simulate delay
  await new Promise((r) => setTimeout(r, 150 + Math.random() * 200));

  if (url === '/automations' && method === 'get') {
    // Return mock data via axios adapter pattern
    return Promise.reject({
      config,
      response: {
        status: 200,
        data: MOCK_AUTOMATIONS,
        headers: {},
        config,
      },
      isMockSuccess: true,
    });
  }

  if (url === '/simulate' && method === 'post') {
    const data = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
    const body = data as {
      nodes: WorkflowNode[];
      edges: WorkflowEdge[];
      id: string;
    };
    const mockResponse = buildSimulationResponse(body.nodes, body.edges, body.id);
    return Promise.reject({
      config,
      response: {
        status: 200,
        data: mockResponse,
        headers: {},
        config,
      },
      isMockSuccess: true,
    });
  }

  return config;
});

// Intercept the "rejection" that is actually our mock success
apiClient.interceptors.response.use(
  (response) => response,
  (error: { isMockSuccess?: boolean; response?: { data: unknown; status: number } }) => {
    if (error?.isMockSuccess && error.response) {
      return Promise.resolve(error.response);
    }
    return Promise.reject(error);
  }
);

// ─── Simulation Builder ───────────────────────────────────────────────────────

function buildSimulationResponse(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
  workflowId: string
): SimulationResponse {
  // Build execution order
  const adjacency = new Map<string, string[]>();
  const inDegree = new Map<string, number>();

  for (const n of nodes) {
    adjacency.set(n.id, []);
    inDegree.set(n.id, 0);
  }
  for (const e of edges) {
    adjacency.get(e.source)?.push(e.target);
    inDegree.set(e.target, (inDegree.get(e.target) ?? 0) + 1);
  }

  const queue: string[] = [];
  for (const [id, deg] of inDegree) {
    if (deg === 0) queue.push(id);
  }

  const orderedIds: string[] = [];
  while (queue.length) {
    const id = queue.shift()!;
    orderedIds.push(id);
    for (const neighbor of adjacency.get(id) ?? []) {
      const d = (inDegree.get(neighbor) ?? 1) - 1;
      inDegree.set(neighbor, d);
      if (d === 0) queue.push(neighbor);
    }
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const steps = orderedIds.map((id) => {
    const node = nodeMap.get(id);
    const data = node?.data;
    const title = (data as { title?: string })?.title ?? node?.type ?? id;
    const kind = data?.kind;

    let status: SimulationResponse['steps'][0]['status'] = 'success';
    let detail = '';
    let duration = Math.floor(Math.random() * 800) + 100;

    if (kind === 'task') {
      status = 'pending';
      detail = `Waiting for assignee: ${(data as { assignee?: string })?.assignee || 'Unassigned'}`;
    } else if (kind === 'approval') {
      status = 'waiting';
      detail = `Waiting for ${(data as { approverRole?: string })?.approverRole || 'approver'}`;
      duration = Math.floor(Math.random() * 2000) + 500;
    } else if (kind === 'automated') {
      status = 'success';
      detail = `Executed action: ${(data as { actionId?: string })?.actionId || 'unknown'}`;
    } else if (kind === 'end') {
      status = 'success';
      detail = (data as { message?: string })?.message ?? 'Workflow completed';
    }

    return { step: title, status, duration, detail };
  });

  const typedSteps = steps as SimulationResponse['steps'];
  const summary = {
    total: typedSteps.length,
    success: typedSteps.filter((s) => s.status === 'success').length,
    pending: typedSteps.filter((s) => s.status === 'pending').length,
    failed: typedSteps.filter((s) => s.status === 'failed').length,
  };

  return {
    workflowId,
    executedAt: new Date().toISOString(),
    steps: typedSteps,
    summary,
  };
}
