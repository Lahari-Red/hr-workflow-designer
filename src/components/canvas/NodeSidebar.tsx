import { NODE_CONFIG, NODE_PALETTE_ORDER } from '@/config/nodeConfig'
import type { NodeType } from '@/types/workflow.types'

interface NodeSidebarProps {
  onDragStart: (e: React.DragEvent, nodeType: NodeType) => void
}

export function NodeSidebar({ onDragStart }: NodeSidebarProps) {
  return (
    <aside className="w-56 border-r border-border bg-panel flex flex-col shadow-panel select-none">
      {/* Header */}
      <div className="px-4 py-4 border-b border-border">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-accent font-mono text-sm">◈</span>
          <h1 className="text-white/90 font-semibold text-sm tracking-tight">
            HR Workflow
          </h1>
        </div>
        <p className="text-white/30 text-[10px] font-mono">Designer v1.0</p>
      </div>

      {/* Node Palette */}
      <div className="px-3 py-4 flex-1">
        <p className="text-[10px] uppercase tracking-widest text-white/30 mb-3 px-1">
          Node Palette
        </p>
        <div className="space-y-1.5">
          {NODE_PALETTE_ORDER.map((type) => {
            const config = NODE_CONFIG[type]
            return (
              <div
                key={type}
                draggable
                onDragStart={(e) => onDragStart(e, type)}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-grab active:cursor-grabbing
                  border ${config.borderColor} ${config.color}
                  hover:brightness-125 transition-all duration-150
                  group
                `}
                title={config.description}
              >
                <span className={`font-mono text-sm ${config.textColor}`}>
                  {config.icon}
                </span>
                <div className="min-w-0">
                  <p className={`text-xs font-medium ${config.textColor}`}>
                    {config.label}
                  </p>
                  <p className="text-[10px] text-white/30 truncate">
                    {config.description}
                  </p>
                </div>
                <span className="ml-auto text-white/10 group-hover:text-white/30 text-xs transition-colors">
                  ⠿
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Instructions */}
      <div className="px-4 py-4 border-t border-border space-y-2">
        <p className="text-[10px] uppercase tracking-widest text-white/20 mb-2">
          Controls
        </p>
        {[
          ['Drag', 'Add node to canvas'],
          ['Click node', 'Edit in panel →'],
          ['Del / Backspace', 'Delete selected'],
          ['Scroll', 'Zoom canvas'],
        ].map(([key, desc]) => (
          <div key={key} className="flex items-start gap-2">
            <kbd className="text-[9px] font-mono bg-white/5 border border-white/10 rounded px-1.5 py-0.5 text-white/40 whitespace-nowrap mt-0.5">
              {key}
            </kbd>
            <span className="text-[10px] text-white/25">{desc}</span>
          </div>
        ))}
      </div>
    </aside>
  )
}
