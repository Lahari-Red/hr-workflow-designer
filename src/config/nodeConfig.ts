import type { NodeConfig, NodeType } from '@/types/workflow.types'

/**
 * NODE CONFIG REGISTRY
 *
 * This is the single source of truth for all node types.
 * To add a new node type:
 *   1. Add the type to NodeType union in workflow.types.ts
 *   2. Add an entry here with its fields and defaults
 *   3. That's it — the rest of the system (forms, canvas, simulation) picks it up automatically.
 *
 * No switch/case, no if/else, no per-type logic anywhere in the UI layer.
 */
export const NODE_CONFIG: Record<NodeType, NodeConfig> = {
  start: {
    type: 'start',
    label: 'Start',
    description: 'Workflow entry point',
    color: 'bg-emerald-950',
    borderColor: 'border-emerald-500',
    textColor: 'text-emerald-400',
    icon: '▶',
    defaultData: {
      label: 'Start',
      nodeType: 'start',
      metadata: [],
    },
    fields: [
      {
        key: 'label',
        label: 'Workflow Title',
        type: 'text',
        required: true,
        placeholder: 'e.g. Employee Onboarding',
      },
      {
        key: 'metadata',
        label: 'Metadata',
        type: 'keyvalue',
        placeholder: 'Add metadata key-value pairs',
      },
    ],
  },

  task: {
    type: 'task',
    label: 'Task',
    description: 'Human task step',
    color: 'bg-blue-950',
    borderColor: 'border-blue-500',
    textColor: 'text-blue-400',
    icon: '◈',
    defaultData: {
      label: 'New Task',
      nodeType: 'task',
      description: '',
      assignee: '',
      dueDate: '',
      customFields: [],
    },
    fields: [
      {
        key: 'label',
        label: 'Title',
        type: 'text',
        required: true,
        placeholder: 'e.g. Collect Documents',
      },
      {
        key: 'description',
        label: 'Description',
        type: 'textarea',
        placeholder: 'Describe what needs to be done...',
      },
      {
        key: 'assignee',
        label: 'Assignee',
        type: 'text',
        placeholder: 'e.g. HR Manager',
      },
      {
        key: 'dueDate',
        label: 'Due Date',
        type: 'text',
        placeholder: 'e.g. 3 business days',
      },
      {
        key: 'customFields',
        label: 'Custom Fields',
        type: 'keyvalue',
      },
    ],
  },

  approval: {
    type: 'approval',
    label: 'Approval',
    description: 'Approval gate step',
    color: 'bg-amber-950',
    borderColor: 'border-amber-500',
    textColor: 'text-amber-400',
    icon: '✦',
    defaultData: {
      label: 'Approval',
      nodeType: 'approval',
      approverRole: 'Manager',
      autoApproveThreshold: 0,
    },
    fields: [
      {
        key: 'label',
        label: 'Title',
        type: 'text',
        required: true,
        placeholder: 'e.g. Manager Approval',
      },
      {
        key: 'approverRole',
        label: 'Approver Role',
        type: 'select',
        options: [
          { value: 'Manager', label: 'Manager' },
          { value: 'HRBP', label: 'HRBP' },
          { value: 'Director', label: 'Director' },
          { value: 'VP', label: 'VP' },
          { value: 'CXO', label: 'CXO' },
        ],
      },
      {
        key: 'autoApproveThreshold',
        label: 'Auto-Approve Threshold (days)',
        type: 'number',
        placeholder: '0 = disabled',
      },
    ],
  },

  automated: {
    type: 'automated',
    label: 'Automated',
    description: 'System-triggered action',
    color: 'bg-violet-950',
    borderColor: 'border-violet-500',
    textColor: 'text-violet-400',
    icon: '⚙',
    defaultData: {
      label: 'Automated Step',
      nodeType: 'automated',
      actionId: '',
      actionParams: {},
    },
    fields: [
      {
        key: 'label',
        label: 'Title',
        type: 'text',
        required: true,
        placeholder: 'e.g. Send Welcome Email',
      },
      {
        key: 'actionId',
        label: 'Action',
        type: 'select',
        asyncOptions: 'automations',   // resolved at render time from API
        options: [],                    // populated dynamically
      },
      // actionParams are rendered dynamically based on selected actionId
    ],
  },

  end: {
    type: 'end',
    label: 'End',
    description: 'Workflow completion',
    color: 'bg-rose-950',
    borderColor: 'border-rose-500',
    textColor: 'text-rose-400',
    icon: '■',
    defaultData: {
      label: 'End',
      nodeType: 'end',
      endMessage: 'Workflow completed successfully.',
      summaryFlag: true,
    },
    fields: [
      {
        key: 'label',
        label: 'Title',
        type: 'text',
        required: true,
      },
      {
        key: 'endMessage',
        label: 'Completion Message',
        type: 'textarea',
        placeholder: 'Message shown on completion...',
      },
      {
        key: 'summaryFlag',
        label: 'Generate Summary Report',
        type: 'boolean',
      },
    ],
  },
}

/** Ordered list for sidebar palette */
export const NODE_PALETTE_ORDER: NodeType[] = [
  'start',
  'task',
  'approval',
  'automated',
  'end',
]
