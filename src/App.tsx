import { useCallback, useState } from 'react'
import { ReactFlowProvider } from '@xyflow/react'
import type { NodeType } from '@/types/workflow.types'
import { useWorkflow } from '@/hooks/useWorkflow'
import { useSimulation } from '@/hooks/useSimulation'
import { useAutomations } from '@/hooks/useAutomations'
import { NodeSidebar } from '@/components/canvas/NodeSidebar'
import { WorkflowCanvas } from '@/components/canvas/WorkflowCanvas'
import { SimulationPanel } from '@/components/canvas/SimulationPanel'
import { NodeFormPanel } from '@/components/forms/NodeFormPanel'

function AppInner() {
  const [dragType, setDragType] = useState<NodeType | null>(null)
  const { automations } = useAutomations()

  const {
    nodes,
    edges,
    selectedNode,
    addNode,
    onConnect,
    updateNodeData,
    deleteSelected,
    handleNodesChange,
    handleEdgesChange,
    setSelectedNodeId,
    exportWorkflow,
    clearWorkflow,
  } = useWorkflow()

  const { result, loading, error, validationErrors, run, reset } = useSimulation()

  // ── Drag from sidebar ────────────────────────────────────────────────────────
  const handleDragStart = useCallback((e: React.DragEvent, type: NodeType) => {
    e.dataTransfer.setData('application/reactflow', type)
    e.dataTransfer.effectAllowed = 'move'
    setDragType(type)
  }, [])

  // ── Drop onto canvas ─────────────────────────────────────────────────────────
  const handleDrop = useCallback(
    (type: NodeType, position: { x: number; y: number }) => {
      addNode(type, position)
      setDragType(null)
    },
    [addNode]
  )

  // ── Export workflow JSON ─────────────────────────────────────────────────────
  const handleExport = useCallback(() => {
    const json = exportWorkflow()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'workflow.json'
    a.click()
    URL.revokeObjectURL(url)
  }, [exportWorkflow])

  // ── Run simulation ───────────────────────────────────────────────────────────
  const handleRunSimulation = useCallback(() => {
    run({ nodes, edges })
  }, [run, nodes, edges])

  return (
    <div className="h-screen w-screen bg-canvas flex flex-col overflow-hidden font-sans">
      {/* Main layout */}
      <div className="flex flex-1 min-h-0 relative">
        {/* Left: Node palette */}
        <NodeSidebar onDragStart={handleDragStart} />

        {/* Center: Canvas */}
        <WorkflowCanvas
          nodes={nodes}
          edges={edges}
          onNodesChange={handleNodesChange}
          onEdgesChange={handleEdgesChange}
          onConnect={onConnect}
          onDrop={handleDrop}
          onDeleteSelected={deleteSelected}
          onRunSimulation={handleRunSimulation}
          onExport={handleExport}
          onClear={clearWorkflow}
          simulationLoading={loading}
        />

        {/* Right: Node form panel */}
        <NodeFormPanel
          node={selectedNode}
          onUpdate={(id, patch) => updateNodeData(id, patch as any)}
          onClose={() => setSelectedNodeId(null)}
          automations={automations}
        />

        {/* Bottom: Simulation output */}
        <SimulationPanel
          result={result}
          loading={loading}
          error={error}
          validationErrors={validationErrors}
          onClose={reset}
        />
      </div>
    </div>
  )
}

export default function App() {
  return (
    <ReactFlowProvider>
      <AppInner />
    </ReactFlowProvider>
  )
}
