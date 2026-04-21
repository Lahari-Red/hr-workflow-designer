import type { SimulationResult } from '@/types/workflow.types'
import { NODE_CONFIG } from '@/config/nodeConfig'

interface SimulationPanelProps {
  result: SimulationResult | null
  loading: boolean
  error: string | null
  validationErrors: string[]
  onClose: () => void
}

export function SimulationPanel({
  result,
  loading,
  error,
  validationErrors,
  onClose,
}: SimulationPanelProps) {
  const isVisible = loading || result !== null || error !== null || validationErrors.length > 0
  if (!isVisible) return null

  return (
    <div className="absolute bottom-0 left-56 right-72 bg-surface border-t border-border shadow-panel z-50 flex flex-col max-h-72">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-accent">▶</span>
          <span className="text-sm font-medium text-white/80">Simulation Output</span>
          {result && (
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                result.success
                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                  : 'bg-amber-950 text-amber-400 border border-amber-800'
              }`}
            >
              {result.success ? '✓ passed' : '⚠ warnings'}
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          className="text-white/30 hover:text-white/60 transition-colors text-lg leading-none"
        >
          ×
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-1.5 font-mono text-xs">
        {/* Loading state */}
        {loading && (
          <div className="flex items-center gap-3 text-white/40 py-4">
            <span className="inline-block w-4 h-4 border border-white/20 border-t-accent rounded-full animate-spin" />
            Simulating workflow execution...
          </div>
        )}

        {/* Validation errors */}
        {validationErrors.length > 0 && (
          <div className="space-y-1">
            <p className="text-rose-400/70 text-[10px] uppercase tracking-widest mb-2">
              Validation Errors
            </p>
            {validationErrors.map((err, i) => (
              <div key={i} className="flex items-start gap-2 text-rose-300">
                <span className="text-rose-500 shrink-0">✕</span>
                {err}
              </div>
            ))}
          </div>
        )}

        {/* API error */}
        {error && (
          <div className="flex items-center gap-2 text-rose-300">
            <span className="text-rose-500">✕</span>
            {error}
          </div>
        )}

        {/* Simulation result */}
        {result && (
          <>
            {/* Summary */}
            <div
              className={`text-[10px] px-3 py-2 rounded border mb-3 ${
                result.success
                  ? 'bg-emerald-950/40 border-emerald-800/50 text-emerald-300'
                  : 'bg-amber-950/40 border-amber-800/50 text-amber-300'
              }`}
            >
              {result.summary}
            </div>

            {/* Execution errors */}
            {result.errors.length > 0 && (
              <div className="mb-3 space-y-1">
                {result.errors.map((err, i) => (
                  <div key={i} className="flex items-start gap-2 text-amber-300/80">
                    <span className="text-amber-500 shrink-0">⚠</span>
                    {err}
                  </div>
                ))}
              </div>
            )}

            {/* Steps timeline */}
            <div className="space-y-1.5">
              {result.steps.map((step, idx) => {
                const config = NODE_CONFIG[step.nodeType]
                const isLast = idx === result.steps.length - 1

                return (
                  <div key={step.nodeId} className="flex items-start gap-3">
                    {/* Step indicator */}
                    <div className="flex flex-col items-center shrink-0">
                      <div
                        className={`
                          w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold
                          ${step.status === 'success' ? 'bg-emerald-900 text-emerald-400 border border-emerald-700' : ''}
                          ${step.status === 'warning' ? 'bg-amber-900 text-amber-400 border border-amber-700' : ''}
                          ${step.status === 'error' ? 'bg-rose-900 text-rose-400 border border-rose-700' : ''}
                        `}
                      >
                        {step.stepIndex}
                      </div>
                      {!isLast && (
                        <div className="w-px h-3 bg-white/10 mt-1" />
                      )}
                    </div>

                    {/* Step content */}
                    <div className="pb-2 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className={`${config?.textColor ?? 'text-white/60'} text-[10px]`}>
                          {config?.icon} {config?.label}
                        </span>
                        <span className="text-white/20 text-[9px]">
                          {new Date(step.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-white/60 text-[11px] leading-relaxed">
                        {step.message}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
