import { useCallback } from 'react'
import type { FieldConfig, KeyValuePair, NodeData } from '@/types/workflow.types'
import type { AutomationAction } from '@/types/workflow.types'

interface DynamicFormProps {
  fields: FieldConfig[]
  data: NodeData
  onChange: (patch: Partial<NodeData>) => void
  automations?: AutomationAction[]
}

/**
 * DynamicFormRenderer
 *
 * Reads an array of FieldConfig and renders the appropriate input.
 * Never knows about specific node types — fully driven by configuration.
 * New field types can be added here without touching node logic.
 */
export function DynamicFormRenderer({ fields, data, onChange, automations = [] }: DynamicFormProps) {
  const handleChange = useCallback(
    (key: string, value: unknown) => onChange({ [key]: value }),
    [onChange]
  )

  return (
    <div className="space-y-4">
      {fields.map((field) => (
        <FormField
          key={field.key}
          field={field}
          value={data[field.key]}
          data={data}
          onChange={handleChange}
          automations={automations}
        />
      ))}

      {/* Dynamic action params for automated nodes */}
      {data.nodeType === 'automated' && data.actionId && (
        <ActionParamsRenderer
          actionId={data.actionId as string}
          params={data.actionParams as Record<string, string> ?? {}}
          automations={automations}
          onChange={(params) => onChange({ actionParams: params })}
        />
      )}
    </div>
  )
}

// ─── Individual Field Component ─────────────────────────────────────────────────
interface FormFieldProps {
  field: FieldConfig
  value: unknown
  data: NodeData
  onChange: (key: string, value: unknown) => void
  automations: AutomationAction[]
}

function FormField({ field, value, onChange, automations }: FormFieldProps) {
  const inputClass =
    'w-full bg-canvas border border-border rounded px-3 py-2 text-sm text-white/90 ' +
    'placeholder-white/20 focus:outline-none focus:border-accent transition-colors font-sans'

  const labelClass = 'block text-[11px] text-white/40 uppercase tracking-widest mb-1.5'

  switch (field.type) {
    case 'text':
      return (
        <div>
          <label className={labelClass}>
            {field.label}
            {field.required && <span className="text-rose-400 ml-1">*</span>}
          </label>
          <input
            type="text"
            value={(value as string) ?? ''}
            placeholder={field.placeholder}
            onChange={(e) => onChange(field.key, e.target.value)}
            className={inputClass}
          />
        </div>
      )

    case 'textarea':
      return (
        <div>
          <label className={labelClass}>{field.label}</label>
          <textarea
            value={(value as string) ?? ''}
            placeholder={field.placeholder}
            rows={3}
            onChange={(e) => onChange(field.key, e.target.value)}
            className={inputClass + ' resize-none'}
          />
        </div>
      )

    case 'number':
      return (
        <div>
          <label className={labelClass}>{field.label}</label>
          <input
            type="number"
            value={(value as number) ?? 0}
            placeholder={field.placeholder}
            min={0}
            onChange={(e) => onChange(field.key, Number(e.target.value))}
            className={inputClass}
          />
        </div>
      )

    case 'select': {
      // Merge static options with async automations if flagged
      const options =
        field.asyncOptions === 'automations'
          ? automations.map((a) => ({ value: a.id, label: a.label }))
          : (field.options ?? [])

      return (
        <div>
          <label className={labelClass}>
            {field.label}
            {field.required && <span className="text-rose-400 ml-1">*</span>}
          </label>
          <select
            value={(value as string) ?? ''}
            onChange={(e) => onChange(field.key, e.target.value)}
            className={inputClass + ' cursor-pointer'}
          >
            <option value="" className="bg-surface">Select...</option>
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-surface">
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      )
    }

    case 'boolean':
      return (
        <div className="flex items-center justify-between">
          <label className={labelClass + ' mb-0'}>{field.label}</label>
          <button
            type="button"
            role="switch"
            aria-checked={!!value}
            onClick={() => onChange(field.key, !value)}
            className={`
              relative w-10 h-5 rounded-full transition-colors duration-200
              ${value ? 'bg-accent' : 'bg-white/10'}
            `}
          >
            <span
              className={`
                absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white
                transition-transform duration-200
                ${value ? 'translate-x-5' : 'translate-x-0'}
              `}
            />
          </button>
        </div>
      )

    case 'keyvalue':
      return (
        <KeyValueEditor
          label={field.label}
          pairs={(value as KeyValuePair[]) ?? []}
          onChange={(pairs) => onChange(field.key, pairs)}
        />
      )

    default:
      return null
  }
}

// ─── Key-Value Editor ───────────────────────────────────────────────────────────
interface KeyValueEditorProps {
  label: string
  pairs: KeyValuePair[]
  onChange: (pairs: KeyValuePair[]) => void
}

function KeyValueEditor({ label, pairs, onChange }: KeyValueEditorProps) {
  const addPair = () => onChange([...pairs, { key: '', value: '' }])

  const updatePair = (index: number, field: 'key' | 'value', val: string) => {
    const updated = pairs.map((p, i) => (i === index ? { ...p, [field]: val } : p))
    onChange(updated)
  }

  const removePair = (index: number) => {
    onChange(pairs.filter((_, i) => i !== index))
  }

  const inputClass =
    'flex-1 bg-canvas border border-border rounded px-2 py-1.5 text-xs text-white/80 ' +
    'placeholder-white/20 focus:outline-none focus:border-accent transition-colors font-mono'

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-[11px] text-white/40 uppercase tracking-widest">{label}</label>
        <button
          type="button"
          onClick={addPair}
          className="text-[10px] text-accent hover:text-blue-300 transition-colors font-mono"
        >
          + add
        </button>
      </div>
      <div className="space-y-1.5">
        {pairs.map((pair, i) => (
          <div key={i} className="flex gap-1.5 items-center">
            <input
              value={pair.key}
              placeholder="key"
              onChange={(e) => updatePair(i, 'key', e.target.value)}
              className={inputClass}
            />
            <span className="text-white/20 text-xs">:</span>
            <input
              value={pair.value}
              placeholder="value"
              onChange={(e) => updatePair(i, 'value', e.target.value)}
              className={inputClass}
            />
            <button
              type="button"
              onClick={() => removePair(i)}
              className="text-white/20 hover:text-rose-400 transition-colors text-xs px-1"
            >
              ✕
            </button>
          </div>
        ))}
        {pairs.length === 0 && (
          <p className="text-white/20 text-xs italic">No entries yet.</p>
        )}
      </div>
    </div>
  )
}

// ─── Action Params Renderer ─────────────────────────────────────────────────────
interface ActionParamsProps {
  actionId: string
  params: Record<string, string>
  automations: AutomationAction[]
  onChange: (params: Record<string, string>) => void
}

function ActionParamsRenderer({ actionId, params, automations, onChange }: ActionParamsProps) {
  const action = automations.find((a) => a.id === actionId)
  if (!action || action.params.length === 0) return null

  const inputClass =
    'w-full bg-canvas border border-border rounded px-3 py-2 text-sm text-white/90 ' +
    'placeholder-white/20 focus:outline-none focus:border-accent transition-colors font-mono'

  return (
    <div className="border border-dashed border-violet-500/30 rounded-lg p-3 space-y-3">
      <p className="text-[10px] text-violet-400/70 uppercase tracking-widest">
        Action Parameters
      </p>
      {action.params.map((param) => (
        <div key={param}>
          <label className="block text-[11px] text-white/40 uppercase tracking-widest mb-1.5">
            {param}
          </label>
          <input
            type="text"
            value={params[param] ?? ''}
            placeholder={`Enter ${param}...`}
            onChange={(e) =>
              onChange({ ...params, [param]: e.target.value })
            }
            className={inputClass}
          />
        </div>
      ))}
    </div>
  )
}
