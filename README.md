# HR Workflow Designer
### Tredence Analytics — Frontend Engineering Internship Case Study

A production-quality visual workflow designer for HR processes, built with React + TypeScript + React Flow.

---

## Quick Start

```bash
npm install
npm run dev
# → http://localhost:5173
```

---

## Architecture

### Guiding Principle
**Configuration over conditionals.** The entire system is driven by a single `NODE_CONFIG` registry. Adding a new node type requires zero changes to UI components, hooks, or form logic — only a new config entry.

### Folder Structure

```
src/
├── types/
│   └── workflow.types.ts     # All TypeScript interfaces (single source of truth)
│
├── config/
│   └── nodeConfig.ts         # NODE_CONFIG registry — drives all node behavior
│
├── api/
│   └── workflowApi.ts        # Mock API layer (getAutomations, simulateWorkflow)
│                              # No fetch calls anywhere in components
│
├── utils/
│   └── validators.ts         # Pure validation functions — no UI dependencies
│                              # validateWorkflow(), validateField()
│
├── hooks/
│   ├── useWorkflow.ts        # Centralized node/edge state + Zustand selection store
│   ├── useSimulation.ts      # Simulation lifecycle (loading, result, error)
│   └── useAutomations.ts     # Async API data fetch for automation actions
│
└── components/
    ├── nodes/
    │   ├── BaseNode.tsx       # Single node renderer for ALL types (config-driven)
    │   └── nodeTypes.ts       # React Flow nodeTypes map (all point to BaseNode)
    │
    ├── forms/
    │   ├── DynamicFormRenderer.tsx  # Renders any field config — text/number/select/
    │   │                              # boolean/keyvalue/textarea — no type conditionals
    │   └── NodeFormPanel.tsx        # Right panel wrapper, calls DynamicFormRenderer
    │
    └── canvas/
        ├── NodeSidebar.tsx       # Draggable node palette (auto-generated from config)
        ├── WorkflowCanvas.tsx    # React Flow canvas + toolbar
        └── SimulationPanel.tsx   # Execution log / timeline display
```

---

## Key Design Decisions

### 1. Config-Driven Node System
`NODE_CONFIG` in `src/config/nodeConfig.ts` is the registry for all node types.
Each entry defines: label, icon, colors, field definitions, and default data.

To add a new node type (e.g. `notification`):
1. Add `'notification'` to the `NodeType` union in `workflow.types.ts`
2. Add an entry to `NODE_CONFIG` with its fields
3. Register it in `nodeTypes.ts`
4. Done — forms, canvas, sidebar, and simulation all pick it up automatically.

### 2. Single BaseNode Component
All five node types (start, task, approval, automated, end) are rendered by one `BaseNode.tsx` component. It reads `NODE_CONFIG[data.nodeType]` for appearance. No `if/switch` per type.

### 3. DynamicFormRenderer
One form component handles all field types. Field definitions in the config drive rendering. Adding a new field type only requires adding a `case` to the renderer — no changes to node configs.

### 4. Separation of Concerns
| Layer | Responsibility |
|---|---|
| `types/` | Shape of data only |
| `config/` | What nodes look like and what fields they have |
| `api/` | Data fetching and mock responses |
| `utils/` | Pure logic (validation, graph traversal) |
| `hooks/` | State management and async lifecycle |
| `components/` | Rendering only — reads from hooks/config |

### 5. Zustand for Cross-Component Selection
`selectedNodeId` is stored in a Zustand store so `BaseNode` (inside React Flow) and `NodeFormPanel` (outside React Flow) can share it without prop drilling.

### 6. Simulation with BFS Graph Traversal
The simulation performs a BFS from the Start node to determine execution order, then generates per-step log entries. Cycle detection uses DFS with 3-color marking (WHITE/GRAY/BLACK).

---

## API Layer

### `GET /automations` (mocked)
```json
[
  { "id": "send_email", "label": "Send Email", "params": ["to", "subject"] },
  { "id": "generate_doc", "label": "Generate Document", "params": ["template", "recipient"] },
  { "id": "send_slack", "label": "Send Slack Message", "params": ["channel", "message"] },
  { "id": "create_ticket", "label": "Create Ticket", "params": ["system", "title", "priority"] },
  { "id": "update_hris", "label": "Update HRIS Record", "params": ["employeeId", "field", "value"] }
]
```

### `POST /simulate` (mocked)
**Input:** `{ nodes: WorkflowNode[], edges: WorkflowEdge[] }`
**Output:** `{ success, steps[], summary, errors[] }`

---

## Validation Rules
1. Workflow must not be empty
2. Exactly one Start node required
3. At least one End node required
4. All nodes must be connected
5. Required fields must not be empty
6. No cycles allowed (DFS detection)

---

## What's Implemented
- [x] All 5 node types with config-driven rendering
- [x] Drag-and-drop from sidebar to canvas
- [x] Connect nodes with edges
- [x] Select → edit in right panel
- [x] Delete nodes/edges (toolbar + keyboard)
- [x] Dynamic form renderer (6 field types)
- [x] Key-value editor for metadata/custom fields
- [x] Dynamic action params for Automated nodes
- [x] Mock API layer (getAutomations, simulateWorkflow)
- [x] Pre-flight validation before simulation
- [x] BFS simulation with step-by-step log
- [x] Export workflow as JSON
- [x] MiniMap + Controls
- [x] Full TypeScript types

## Bonus Implemented
- [x] Export/Import workflow as JSON
- [x] MiniMap
- [x] Zoom controls

## What I'd Add With More Time
- [ ] Import workflow from JSON (file upload UI)
- [ ] Undo/Redo (using `useUndoable` or immer patches)
- [ ] Visual error indicators on nodes (red border for invalid)
- [ ] Node templates (e.g. "Onboarding Template")
- [ ] Auto-layout (Dagre algorithm)
- [ ] Node version history
- [ ] Edge labels / conditional routing
- [ ] Real backend (FastAPI or Express) with DB persistence
- [ ] Drag-to-reorder node fields in config

---

## Tech Stack
| Tool | Purpose |
|---|---|
| Vite + React 18 | Build tooling, UI framework |
| TypeScript | Type safety across all layers |
| @xyflow/react | Canvas, nodes, edges, handles |
| Tailwind CSS | Utility-first styling |
| Zustand | Cross-component selection state |

---

*Built for Tredence Analytics — AI Agents Engineering Team, 2025*
