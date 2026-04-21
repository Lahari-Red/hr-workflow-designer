import { useRef, useCallback } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  type ReactFlowInstance,
  type NodeChange,
  type EdgeChange,
  type Connection,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import type { NodeType, WorkflowNode, WorkflowEdge } from '@/types/workflow.types'
import { nodeTypes } from '@/components/nodes/nodeTypes'
import { NODE_CONFIG } from '@/config/nodeConfig'

interface WorkflowCanvasProps {
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  onNodesChange: (changes: NodeChange<WorkflowNode>[]) => void
  onEdgesChange: (changes: EdgeChange<WorkflowEdge>[]) => void
  onConnect: (connection: Connection) => void
  onDrop: (type: NodeType, position: { x: number; y: number }) => void
  onDeleteSelected: () => void
  onRunSimulation: () => void
  onExport: () => void
  onClear: () => void
  simulationLoading: boolean
}

export function WorkflowCanvas({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onDrop,
  onDeleteSelected,
  onRunSimulation,
  onExport,
  onClear,
  simulationLoading,
}: WorkflowCanvasProps) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const reactFlowInstance = useRef<ReactFlowInstance<WorkflowNode, WorkflowEdge> | null>(null)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      const type = e.dataTransfer.getData('application/reactflow') as NodeType
      if (!type || !reactFlowInstance.current || !reactFlowWrapper.current) return
      const bounds = reactFlowWrapper.current.getBoundingClientRect()
      const position = reactFlowInstance.current.screenToFlowPosition({
        x: e.clientX - bounds.left,
        y: e.clientY - bounds.top,
      })
      onDrop(type, position)
    },
    [onDrop]
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if ((e.target as HTMLElement).tagName === 'INPUT') return
        if ((e.target as HTMLElement).tagName === 'TEXTAREA') return
        onDeleteSelected()
      }
    },
    [onDeleteSelected]
  )

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {/* Toolbar */}
      <div className="h-11 border-b border-border bg-surface flex items-center px-4 gap-2 shrink-0">
        <span className="text-white/30 text-[10px] uppercase tracking-widest mr-2">Canvas</span>
        <div className="flex items-center gap-1 ml-auto">
          <ToolbarButton onClick={onRunSimulation} disabled={simulationLoading} variant="accent" title="Run simulation">
            {simulationLoading ? (
              <><span className="inline-block w-3 h-3 border border-white/40 border-t-white rounded-full animate-spin" />Running...</>
            ) : <>▶ Run Workflow</>}
          </ToolbarButton>
          <ToolbarButton onClick={onExport} title="Export as JSON">↓ Export</ToolbarButton>
          <ToolbarButton onClick={onDeleteSelected} title="Delete selected (Del)">✕ Delete</ToolbarButton>
          <ToolbarButton onClick={onClear} variant="danger" title="Clear canvas">⚠ Clear All</ToolbarButton>
        </div>
      </div>

      {/* React Flow */}
      <div
        ref={reactFlowWrapper}
        className="flex-1 relative"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        style={{ outline: 'none' }}
      >
        <ReactFlow<WorkflowNode, WorkflowEdge>
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onInit={(instance) => { reactFlowInstance.current = instance }}
          fitView
          deleteKeyCode={null}
          style={{ background: 'transparent' }}
          defaultEdgeOptions={{
            style: { stroke: 'rgba(255,255,255,0.2)', strokeWidth: 1.5 },
            animated: true,
          }}
          connectionLineStyle={{ stroke: 'rgba(59,130,246,0.6)', strokeWidth: 1.5 }}
        >
          <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="rgba(255,255,255,0.06)" />
          <Controls
            style={{ background: 'rgba(22,27,39,0.9)', border: '1px solid rgba(42,51,71,1)', borderRadius: '8px' }}
          />
          <MiniMap
            style={{ background: 'rgba(22,27,39,0.9)', border: '1px solid rgba(42,51,71,1)', borderRadius: '8px' }}
            nodeColor={(node) => {
              const n = node as WorkflowNode
              const config = NODE_CONFIG[n.data?.nodeType]
              const colorMap: Record<string, string> = {
                'bg-emerald-950': '#064e3b',
                'bg-blue-950': '#172554',
                'bg-amber-950': '#451a03',
                'bg-violet-950': '#2e1065',
                'bg-rose-950': '#4c0519',
              }
              return colorMap[config?.color ?? ''] ?? '#334155'
            }}
            maskColor="rgba(15,17,23,0.7)"
          />
        </ReactFlow>

        {nodes.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center">
              <p className="text-white/10 text-6xl mb-4 font-mono">◈</p>
              <p className="text-white/20 text-sm">Drag nodes from the left panel</p>
              <p className="text-white/10 text-xs mt-1">to start building your workflow</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

interface ToolbarButtonProps {
  onClick: () => void
  children: React.ReactNode
  disabled?: boolean
  variant?: 'default' | 'accent' | 'danger'
  title?: string
}

function ToolbarButton({ onClick, children, disabled, variant = 'default', title }: ToolbarButtonProps) {
  const base = 'flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed'
  const variants = {
    default: 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white/80 border border-border',
    accent: 'bg-accent text-white hover:bg-blue-400 border border-blue-400/50',
    danger: 'bg-rose-950/50 text-rose-400 hover:bg-rose-900/50 border border-rose-500/20',
  }
  return (
    <button onClick={onClick} disabled={disabled} title={title} className={`${base} ${variants[variant]}`}>
      {children}
    </button>
  )
}
