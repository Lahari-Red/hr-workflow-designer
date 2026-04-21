import type { NodeTypes } from '@xyflow/react'
import BaseNode from './BaseNode'

export const nodeTypes: NodeTypes = {
  start: BaseNode as NodeTypes[string],
  task: BaseNode as NodeTypes[string],
  approval: BaseNode as NodeTypes[string],
  automated: BaseNode as NodeTypes[string],
  end: BaseNode as NodeTypes[string],
}
