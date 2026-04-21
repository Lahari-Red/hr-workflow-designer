import { useState, useCallback } from 'react'
import type { SimulationResult, WorkflowGraph } from '@/types/workflow.types'
import { simulateWorkflow } from '@/api/workflowApi'
import { validateWorkflow } from '@/utils/validators'

interface SimulationState {
  result: SimulationResult | null
  loading: boolean
  error: string | null
  validationErrors: string[]
}

export function useSimulation() {
  const [state, setState] = useState<SimulationState>({
    result: null,
    loading: false,
    error: null,
    validationErrors: [],
  })

  const run = useCallback(async (graph: WorkflowGraph) => {
    // Pre-flight validation
    const validation = validateWorkflow(graph)
    const errorMessages = validation.errors
      .filter((e) => e.severity === 'error')
      .map((e) => e.message)

    if (errorMessages.length > 0) {
      setState((s) => ({ ...s, validationErrors: errorMessages, result: null }))
      return
    }

    setState({ result: null, loading: true, error: null, validationErrors: [] })

    try {
      const result = await simulateWorkflow(graph)
      setState({ result, loading: false, error: null, validationErrors: [] })
    } catch (err) {
      setState({
        result: null,
        loading: false,
        error: err instanceof Error ? err.message : 'Simulation failed.',
        validationErrors: [],
      })
    }
  }, [])

  const reset = useCallback(() => {
    setState({ result: null, loading: false, error: null, validationErrors: [] })
  }, [])

  return { ...state, run, reset }
}
