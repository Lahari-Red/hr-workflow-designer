import type {
  AutomationAction,
  SimulationResult,
  SimulationStep,
  WorkflowGraph,
} from '@/types/workflow.types'
import { NODE_CONFIG } from '@/config/nodeConfig'

// ─── Simulated network delay ────────────────────────────────────────────────────
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))

// ─── Mock Data ──────────────────────────────────────────────────────────────────
const MOCK_AUTOMATIONS: AutomationAction[] = [
  { id: 'send_email', label: 'Send Email', params: ['to', 'subject'] },
  { id: 'generate_doc', label: 'Generate Document', params: ['template', 'recipient'] },
  { id: 'send_slack', label: 'Send Slack Message', params: ['channel', 'message'] },
  { id: 'create_ticket', label: 'Create Ticket', params: ['system', 'title', 'priority'] },
  { id: 'update_hris', label: 'Update HRIS Record', params: ['employeeId', 'field', 'value'] },
]

// ─── GET /automations ───────────────────────────────────────────────────────────
export async function getAutomations(): Promise<AutomationAction[]> {
  await delay(300)
  return MOCK_AUTOMATIONS
}

// ─── POST /simulate ─────────────────────────────────────────────────────────────
export async function simulateWorkflow(graph: WorkflowGraph): Promise<SimulationResult> {
  await delay(800)

  const { nodes, edges } = graph
  const errors: string[] = []

  if (nodes.length === 0) {
    return { success: false, steps: [], summary: 'No nodes to simulate.', errors: ['Workflow is empty'] }
  }

  // Build adjacency for topological traversal
  const adjacency = new Map<string, string[]>()
  nodes.forEach((n) => adjacency.set(n.id, []))
  edges.forEach((e) => {
    adjacency.get(e.source)?.push(e.target)
  })

  // Find start node
  const startNode = nodes.find((n) => n.type === 'start')
  if (!startNode) {
    errors.push('No Start node found.')
    return { success: false, steps: [], summary: 'Simulation failed.', errors }
  }

  // BFS traversal to simulate execution order
  const visited = new Set<string>()
  const queue: string[] = [startNode.id]
  const orderedIds: string[] = []

  while (queue.length > 0) {
    const current = queue.shift()!
    if (visited.has(current)) {
      errors.push(`Cycle detected at node ${current}`)
      continue
    }
    visited.add(current)
    orderedIds.push(current)
    const neighbors = adjacency.get(current) ?? []
    queue.push(...neighbors)
  }

  // Unvisited = disconnected nodes
  nodes.forEach((n) => {
    if (!visited.has(n.id)) {
      errors.push(`Node "${n.data.label}" is not connected to the workflow.`)
    }
  })

  const now = new Date()
  const steps: SimulationStep[] = orderedIds.map((id, idx) => {
    const node = nodes.find((n) => n.id === id)!
    const config = NODE_CONFIG[node.type]

    const stepTime = new Date(now.getTime() + idx * 1500)
    const timestamp = stepTime.toISOString()

    const message = buildStepMessage(node.type, node.data)
    const status = errors.some((e) => e.includes(node.data.label)) ? 'warning' : 'success'

    return {
      stepIndex: idx + 1,
      nodeId: id,
      nodeType: node.type,
      label: node.data.label,
      status,
      message: `[${config.label.toUpperCase()}] ${message}`,
      timestamp,
    }
  })

  const hasErrors = errors.length > 0
  const summary = hasErrors
    ? `Simulation completed with ${errors.length} issue(s). Review warnings.`
    : `Workflow executed successfully across ${steps.length} step(s).`

  return {
    success: !hasErrors,
    steps,
    summary,
    errors,
  }
}

// ─── Helpers ────────────────────────────────────────────────────────────────────
function buildStepMessage(type: string, data: Record<string, unknown>): string {
  switch (type) {
    case 'start':
      return `Workflow "${data.label}" initiated.`
    case 'task':
      return `Task "${data.label}" assigned to ${data.assignee || 'unassigned'}. Due: ${data.dueDate || 'no due date'}.`
    case 'approval':
      return `Awaiting approval from ${data.approverRole || 'unset role'}. Auto-approve after ${data.autoApproveThreshold ?? 0} day(s).`
    case 'automated': {
      const actionId = (data.actionId as string) || 'none'
      const action = MOCK_AUTOMATIONS.find((a) => a.id === actionId)
      return `Executing action: ${action?.label ?? actionId}.`
    }
    case 'end':
      return `${data.endMessage || 'Workflow complete.'} Summary: ${data.summaryFlag ? 'enabled' : 'disabled'}.`
    default:
      return `Step "${data.label}" processed.`
  }
}
