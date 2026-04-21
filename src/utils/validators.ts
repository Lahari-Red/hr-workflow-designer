import type { ValidationError, ValidationResult, WorkflowGraph } from '@/types/workflow.types'
import { NODE_CONFIG } from '@/config/nodeConfig'

/**
 * Validates a workflow graph.
 * Returns a list of errors and warnings.
 * Intentionally pure — no side effects, no UI dependencies.
 */
export function validateWorkflow(graph: WorkflowGraph): ValidationResult {
  const errors: ValidationError[] = []
  const { nodes, edges } = graph

  // ── Rule 1: Workflow must not be empty ──────────────────────────────────────
  if (nodes.length === 0) {
    errors.push({ message: 'Workflow has no nodes.', severity: 'error' })
    return { valid: false, errors }
  }

  // ── Rule 2: Must have exactly one Start node ────────────────────────────────
  const startNodes = nodes.filter((n) => n.type === 'start')
  if (startNodes.length === 0) {
    errors.push({ message: 'Workflow must have a Start node.', severity: 'error' })
  } else if (startNodes.length > 1) {
    errors.push({ message: 'Workflow must have only one Start node.', severity: 'error' })
  }

  // ── Rule 3: Must have at least one End node ─────────────────────────────────
  const endNodes = nodes.filter((n) => n.type === 'end')
  if (endNodes.length === 0) {
    errors.push({ message: 'Workflow must have at least one End node.', severity: 'error' })
  }

  // ── Rule 4: All nodes must be connected ─────────────────────────────────────
  const connectedIds = new Set<string>()
  edges.forEach((e) => {
    connectedIds.add(e.source)
    connectedIds.add(e.target)
  })

  if (nodes.length > 1) {
    nodes.forEach((node) => {
      if (!connectedIds.has(node.id)) {
        errors.push({
          nodeId: node.id,
          message: `Node "${node.data.label}" is not connected.`,
          severity: 'warning',
        })
      }
    })
  }

  // ── Rule 5: Required fields must not be empty ────────────────────────────────
  nodes.forEach((node) => {
    const config = NODE_CONFIG[node.type]
    config.fields
      .filter((f) => f.required)
      .forEach((field) => {
        const value = node.data[field.key]
        if (!value || (typeof value === 'string' && value.trim() === '')) {
          errors.push({
            nodeId: node.id,
            field: field.key,
            message: `"${field.label}" is required on node "${node.data.label}".`,
            severity: 'error',
          })
        }
      })
  })

  // ── Rule 6: Detect cycles (DFS) ──────────────────────────────────────────────
  const adjacency = new Map<string, string[]>()
  nodes.forEach((n) => adjacency.set(n.id, []))
  edges.forEach((e) => adjacency.get(e.source)?.push(e.target))

  if (hasCycle(adjacency)) {
    errors.push({
      message: 'Workflow contains a cycle, which is not allowed.',
      severity: 'error',
    })
  }

  return {
    valid: errors.filter((e) => e.severity === 'error').length === 0,
    errors,
  }
}

function hasCycle(adjacency: Map<string, string[]>): boolean {
  const WHITE = 0, GRAY = 1, BLACK = 2
  const color = new Map<string, number>()
  adjacency.forEach((_, id) => color.set(id, WHITE))

  const dfs = (id: string): boolean => {
    color.set(id, GRAY)
    for (const neighbor of adjacency.get(id) ?? []) {
      if (color.get(neighbor) === GRAY) return true
      if (color.get(neighbor) === WHITE && dfs(neighbor)) return true
    }
    color.set(id, BLACK)
    return false
  }

  for (const id of adjacency.keys()) {
    if (color.get(id) === WHITE && dfs(id)) return true
  }
  return false
}

/** Validates a single field value against its config */
export function validateField(value: unknown, required: boolean): string | null {
  if (required && (!value || (typeof value === 'string' && value.trim() === ''))) {
    return 'This field is required.'
  }
  return null
}
