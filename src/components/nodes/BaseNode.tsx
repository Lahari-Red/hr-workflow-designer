import { memo } from 'react'
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react'
import type { NodeData, NodeType } from '@/types/workflow.types'
import { NODE_CONFIG } from '@/config/nodeConfig'
import { useSelectionStore } from '@/hooks/useWorkflow'

type BaseNodeProps = NodeProps<Node<NodeData, NodeType>>

function BaseNode({ id, data, selected }: BaseNodeProps) {
  const config = NODE_CONFIG[data.nodeType]
  const { setSelectedNodeId } = useSelectionStore()

  const isStart = data.nodeType === 'start'
  const isEnd = data.nodeType === 'end'

  return (
    <div
      className={`
        relative min-w-[160px] max-w-[220px] rounded-lg border
        ${config.color} ${config.borderColor}
        transition-all duration-150 cursor-pointer
        ${selected
          ? 'ring-2 ring-white/30 shadow-node scale-[1.02]'
          : 'hover:brightness-110'
        }
      `}
      onClick={() => setSelectedNodeId(id)}
    >
      {!isStart && (
        <Handle
          type="target"
          position={Position.Top}
          className="!w-3 !h-3 !bg-white/20 !border !border-white/40 hover:!bg-white/60 transition-colors"
        />
      )}

      <div className="px-3 py-2.5">
        <div className="flex items-center gap-2">
          <span className={`text-sm font-mono ${config.textColor}`}>{config.icon}</span>
          <span className={`text-[10px] uppercase tracking-widest font-medium ${config.textColor} opacity-70`}>
            {config.label}
          </span>
        </div>
        <div className="mt-1.5 text-white/90 text-sm font-medium leading-snug truncate">
          {data.label}
        </div>
        {data.nodeType === 'task' && data.assignee && (
          <div className="mt-1 text-[10px] text-white/40 truncate">→ {data.assignee as string}</div>
        )}
        {data.nodeType === 'approval' && data.approverRole && (
          <div className="mt-1 text-[10px] text-white/40 truncate">✦ {data.approverRole as string}</div>
        )}
        {data.nodeType === 'automated' && data.actionId && (
          <div className="mt-1 text-[10px] text-white/40 truncate font-mono">⚙ {data.actionId as string}</div>
        )}
      </div>

      {!isEnd && (
        <Handle
          type="source"
          position={Position.Bottom}
          className="!w-3 !h-3 !bg-white/20 !border !border-white/40 hover:!bg-white/60 transition-colors"
        />
      )}
    </div>
  )
}

export default memo(BaseNode)
