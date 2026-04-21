import type { Node, Edge } from '@xyflow/react'

// ─── Node Types ────────────────────────────────────────────────────────────────
export type NodeType = 'start' | 'task' | 'approval' | 'automated' | 'end'

// ─── Field Types for Config-Driven Form System ─────────────────────────────────
export type FieldType = 'text' | 'number' | 'select' | 'boolean' | 'keyvalue' | 'textarea'

export interface SelectOption {
  value: string
  label: string
}

export interface FieldConfig {
  key: string
  label: string
  type: FieldType
  required?: boolean
  placeholder?: string
  options?: SelectOption[]
  asyncOptions?: string
  dependentParams?: string
}

// ─── Node Configuration Registry ───────────────────────────────────────────────
export interface NodeConfig {
  type: NodeType
  label: string
  description: string
  color: string
  borderColor: string
  textColor: string
  icon: string
  fields: FieldConfig[]
  defaultData: NodeData
}

// ─── Node Data Model ────────────────────────────────────────────────────────────
export interface KeyValuePair {
  key: string
  value: string
}

export interface NodeData extends Record<string, unknown> {
  label: string
  nodeType: NodeType
  metadata?: KeyValuePair[]
  description?: string
  assignee?: string
  dueDate?: string
  customFields?: KeyValuePair[]
  approverRole?: string
  autoApproveThreshold?: number
  actionId?: string
  actionParams?: Record<string, string>
  endMessage?: string
  summaryFlag?: boolean
}

// ─── Workflow Graph — extend React Flow types ──────────────────────────────────
export type WorkflowNode = Node<NodeData, NodeType>
export type WorkflowEdge = Edge

export interface WorkflowGraph {
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
}

// ─── Mock API Types ─────────────────────────────────────────────────────────────
export interface AutomationAction {
  id: string
  label: string
  params: string[]
}

export interface SimulationStep {
  stepIndex: number
  nodeId: string
  nodeType: NodeType
  label: string
  status: 'success' | 'warning' | 'error'
  message: string
  timestamp: string
}

export interface SimulationResult {
  success: boolean
  steps: SimulationStep[]
  summary: string
  errors: string[]
}

// ─── Validation ─────────────────────────────────────────────────────────────────
export interface ValidationError {
  nodeId?: string
  field?: string
  message: string
  severity: 'error' | 'warning'
}

export interface ValidationResult {
  valid: boolean
  errors: ValidationError[]
}
