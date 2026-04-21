import { useState, useEffect } from 'react'
import type { AutomationAction } from '@/types/workflow.types'
import { getAutomations } from '@/api/workflowApi'

export function useAutomations() {
  const [automations, setAutomations] = useState<AutomationAction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAutomations()
      .then(setAutomations)
      .finally(() => setLoading(false))
  }, [])

  return { automations, loading }
}
