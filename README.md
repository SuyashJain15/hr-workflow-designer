# HR Workflow Designer

A **production-quality, visual workflow designer** for HR processes — built with React, TypeScript, React Flow, Tailwind CSS v4, Zustand, React Hook Form, and Zod.

Designed as part of the **Tredence Engineering Case Study**, this system allows HR administrators to visually design, configure, validate, and simulate complex workflows like employee onboarding, leave approvals, and document verification.

---

## 🚀 Getting Started

```bash
cd hr-workflow-designer
npm install
npm run dev        # Development server at http://localhost:5173
npm test           # Run 22 unit tests
npm run build      # Production build
```

---

## 📁 Project Structure

```
src/
├── app/
│   └── App.tsx                     # Root layout component
├── components/
│   ├── canvas/
│   │   ├── WorkflowCanvas.tsx       # React Flow canvas with DnD
│   │   └── CanvasToolbar.tsx        # Toolbar (undo/redo, import/export)
│   ├── nodes/
│   │   ├── registry.ts              # Abstract node registry
│   │   ├── StartNode.tsx
│   │   ├── TaskNode.tsx
│   │   ├── ApprovalNode.tsx
│   │   ├── AutomatedNode.tsx
│   │   └── EndNode.tsx
│   ├── sidebar/
│   │   └── NodePalette.tsx          # Draggable palette from registry
│   └── panels/
│       ├── NodeConfigPanel.tsx      # Dynamic config panel
│       └── SimulationPanel.tsx      # Simulation sandbox + log
├── store/
│   ├── workflowStore.ts             # Zustand workflow state + history
│   └── uiStore.ts                   # UI state (selected node, panels)
├── services/
│   ├── api.ts                       # Axios instance + mock interceptors
│   ├── automationService.ts         # GET /automations
│   └── simulationService.ts         # POST /simulate
├── types/
│   ├── nodes.ts                     # Discriminated union node data
│   ├── workflow.ts                  # Workflow schema types
│   ├── api.ts                       # API response types
│   └── forms.ts                     # Zod schemas + inferred form types
├── utils/
│   ├── graphUtils.ts                # Graph traversal, validation, serialization
│   └── idGenerator.ts               # Unique ID generation
└── test/
    ├── graphUtils.test.ts           # 13 graph utility tests
    └── formSchemas.test.ts          # 9 form validation tests
```

---

## 🧩 Features

### Workflow Canvas
- Drag nodes from palette onto canvas
- Snap-to-grid (16px), animated smoothstep edges
- Pan, zoom, minimap (React Flow built-ins)
- Delete nodes/edges with `Backspace` or `Delete`
- Select node → opens config panel

### Node Types (5)
| Node | Color | Purpose |
|---|---|---|
| **Start** | Emerald | Entry point, single allowed |
| **Task** | Blue | Manual task with assignee, due date, custom fields |
| **Approval** | Amber | Requires role sign-off, auto-approve threshold |
| **Automated** | Purple | Runs a mock API action with dynamic parameters |
| **End** | Rose | Terminal node with optional summary |

### Node Configuration Panel
- React Hook Form + Zod validated forms
- Per-node form schemas, fully typed
- Key-value pair editors for metadata and custom fields
- Dynamic parameter form for Automated nodes (driven by selected action)

### Mock API Layer
- `GET /automations` — Returns 6 configurable automation actions
- `POST /simulate` — Topologically traverses graph, returns execution log
- Axios interceptors — zero backend required, swappable with real endpoints

### Simulation Sandbox
- Validates workflow (start node, end node, cycles, isolated nodes)
- Animated step-by-step execution timeline
- Status badges: success / pending / waiting / failed

### Toolbar & UX
- Undo/Redo (50-step history stack)
- Export / Import workflow JSON
- Inline workflow name editor
- Reset canvas

---

## 🏗️ Architecture Decisions

### 1. Node Registry Pattern
All node type definitions live in `registry.ts`. Adding a new node type requires zero changes to canvas, palette, or panel code — only a new entry in the registry.

### 2. Discriminated Union Node Data
Node data uses TypeScript discriminated unions via `kind`, enabling exhaustive pattern matching.

### 3. Zod-Driven Dynamic Forms
Each node's form schema lives in `forms.ts`. The `DynamicFormRenderer` switches on `data.kind` to render the correct form.

### 4. Zustand Slices
Two separate stores prevent unnecessary re-renders:
- `workflowStore` — Nodes, edges, history, import/export
- `uiStore` — Selected node ID, panel open states

### 5. Mock Axios Interceptors
Intercepted before hitting the network. Swapping to real API = remove the interceptor.

### 6. Kahn's Algorithm for Graph Validation
Pure utility functions for topological sort, cycle detection, isolated node detection, and full workflow validation.

---

## 🧪 Tests

22 tests across 2 suites:

| Suite | Tests |
|---|---|
| `graphUtils.test.ts` | Topological sort, cycle detection, isolated nodes, validation |
| `formSchemas.test.ts` | All 5 Zod schemas — valid and error cases |

---

## ⚙️ Tech Stack

| Tool | Version | Purpose |
|---|---|---|
| React | 19 | UI framework |
| TypeScript | 6 (strict) | Type safety |
| Vite | 8 | Build tool |
| React Flow | 11 | Canvas & graph rendering |
| Tailwind CSS | 4 | Styling (CSS-first @theme) |
| Zustand | 5 | State management |
| React Hook Form | 7 | Form management |
| Zod | 4 | Schema validation |
| Axios | 1 | HTTP client (mock layer) |
| Vitest | 4 | Unit testing |

---

## 🔮 Future Improvements

- Real backend integration (swap mock interceptors)
- Conditional branching (if/else edges)
- Node grouping / swim lanes
- Multi-output handles
- Workflow versioning & changelog
- User authentication & RBAC
- Template library (pre-built HR workflows)
