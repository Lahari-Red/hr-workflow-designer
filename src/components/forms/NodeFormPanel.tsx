import type { WorkflowNode } from '@/types/workflow.types'
import { NODE_CONFIG } from '@/config/nodeConfig'
import { DynamicFormRenderer } from './DynamicFormRenderer'
import type { AutomationAction } from '@/types/workflow.types'

interface NodeFormPanelProps {
  node: WorkflowNode | null
  onUpdate: (nodeId: string, patch: Record<string, unknown>) => void
  onClose: () => void
  automations: AutomationAction[]
}

export function NodeFormPanel({ node, onUpdate, onClose, automations }: NodeFormPanelProps) {
  if (!node) {
    return (
      <aside className="w-72 border-l border-border bg-panel flex flex-col">
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center">
            <div className="text-4xl mb-3 opacity-20">◈</div>
            <p className="text-white/30 text-sm">Select a node to configure it</p>
          </div>
        </div>
      </aside>
    )
  }

  const config = NODE_CONFIG[node.data.nodeType]

  return (
    <aside className="w-72 border-l border-border bg-panel flex flex-col shadow-panel-right">
      {/* Header */}
      <div className={`px-4 py-3 border-b border-border flex items-center justify-between`}>
        <div className="flex items-center gap-2.5">
          <span className={`font-mono text-base ${config.textColor}`}>{config.icon}</span>
          <div>
            <p className={`text-[10px] uppercase tracking-widest ${config.textColor} opacity-70`}>
              {config.label}
            </p>
            <p className="text-white/80 text-sm font-medium leading-tight truncate max-w-[160px]">
              {node.data.label}
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-white/30 hover:text-white/70 transition-colors text-lg leading-none"
          title="Close panel"
        >
          ×
        </button>
      </div>

      {/* Node ID */}
      <div className="px-4 py-2 border-b border-border/50">
        <p className="text-[9px] text-white/20 font-mono truncate">{node.id}</p>
      </div>

      {/* Scrollable form area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
        <DynamicFormRenderer
          fields={config.fields}
          data={node.data}
          onChange={(patch) => onUpdate(node.id, patch)}
          automations={automations}
        />
      </div>

      {/* Footer hint */}
      <div className="px-4 py-3 border-t border-border/50">
        <p className="text-[10px] text-white/20 text-center">
          Changes apply immediately
        </p>
      </div>
    </aside>
  )
}
