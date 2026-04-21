import { useCallback } from 'react'
import {
  useNodesState,
  useEdgesState,
  addEdge,
  type Connection,
  type NodeChange,
  type EdgeChange,
} from '@xyflow/react'
import { create } from 'zustand'
import type { WorkflowNode, WorkflowEdge, NodeData, NodeType } from '@/types/workflow.types'
import { NODE_CONFIG } from '@/config/nodeConfig'

let nodeCounter = 1

function generateId(type: NodeType): string {
  return `${type}_${nodeCounter++}_${Date.now().toString(36)}`
}

// ─── Zustand store for selected node (cross-component) ─────────────────────────
interface SelectionStore {
  selectedNodeId: string | null
  setSelectedNodeId: (id: string | null) => void
}

export const useSelectionStore = create<SelectionStore>((set) => ({
  selectedNodeId: null,
  setSelectedNodeId: (id) => set({ selectedNodeId: id }),
}))

// ─── Main workflow hook ────────────────────────────────────────────────────────
export function useWorkflow() {
  const [nodes, setNodes, onNodesChange] = useNodesState<WorkflowNode>([])
  const [edges, setEdges, onEdgesChange] = useEdgesState<WorkflowEdge>([])
  const { selectedNodeId, setSelectedNodeId } = useSelectionStore()

  const addNode = useCallback(
    (type: NodeType, position: { x: number; y: number }) => {
      const config = NODE_CONFIG[type]
      const id = generateId(type)
      const newNode: WorkflowNode = {
        id,
        type,
        position,
        data: { ...config.defaultData },
      }
      setNodes((prev) => [...prev, newNode])
      setSelectedNodeId(id)
    },
    [setNodes, setSelectedNodeId]
  )

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((prev) =>
        addEdge(
          { ...connection, id: `edge_${connection.source}_${connection.target}` },
          prev
        )
      )
    },
    [setEdges]
  )

  const updateNodeData = useCallback(
    (nodeId: string, patch: Partial<NodeData>) => {
      setNodes((prev) =>
        prev.map((n) =>
          n.id === nodeId ? { ...n, data: { ...n.data, ...patch } } : n
        )
      )
    },
    [setNodes]
  )

  const deleteSelected = useCallback(() => {
    setNodes((prev) => prev.filter((n) => !n.selected))
    setEdges((prev) => prev.filter((e) => !e.selected))
    setSelectedNodeId(null)
  }, [setNodes, setEdges, setSelectedNodeId])

  const handleNodesChange = useCallback(
    (changes: NodeChange<WorkflowNode>[]) => {
      onNodesChange(changes)
      changes.forEach((change) => {
        if (change.type === 'select') {
          if (change.selected) setSelectedNodeId(change.id)
          else if (selectedNodeId === change.id) setSelectedNodeId(null)
        }
        if (change.type === 'remove' && selectedNodeId === change.id) {
          setSelectedNodeId(null)
        }
      })
    },
    [onNodesChange, selectedNodeId, setSelectedNodeId]
  )

  const handleEdgesChange = useCallback(
    (changes: EdgeChange<WorkflowEdge>[]) => {
      onEdgesChange(changes)
    },
    [onEdgesChange]
  )

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null

  const exportWorkflow = useCallback(() => {
    return JSON.stringify({ nodes, edges }, null, 2)
  }, [nodes, edges])

  const importWorkflow = useCallback(
    (json: string) => {
      try {
        const parsed = JSON.parse(json)
        if (parsed.nodes && parsed.edges) {
          setNodes(parsed.nodes)
          setEdges(parsed.edges)
        }
      } catch (e) {
        console.error('Invalid workflow JSON', e)
      }
    },
    [setNodes, setEdges]
  )

  const clearWorkflow = useCallback(() => {
    setNodes([])
    setEdges([])
    setSelectedNodeId(null)
  }, [setNodes, setEdges, setSelectedNodeId])

  return {
    nodes,
    edges,
    selectedNode,
    selectedNodeId,
    addNode,
    onConnect,
    updateNodeData,
    deleteSelected,
    handleNodesChange,
    handleEdgesChange,
    setSelectedNodeId,
    exportWorkflow,
    importWorkflow,
    clearWorkflow,
  }
}
