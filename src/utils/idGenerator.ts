// ─── ID Generator ─────────────────────────────────────────────────────────────

let counter = 0;

export function generateId(prefix = 'node'): string {
  counter++;
  return `${prefix}_${Date.now()}_${counter}`;
}

export function generateWorkflowId(): string {
  return `wf_${Date.now()}`;
}
