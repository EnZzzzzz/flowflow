import { Handle, Position } from '@xyflow/react'
import type { NodeProps } from '@xyflow/react'

const CATEGORY_COLORS: Record<string, string> = {
  input: '#4F6FFF',
  transform: '#8B5CF6',
  output: '#10B981',
  control: '#F59E0B',
  custom: '#6B7280',
}

type CustomNodeData = {
  label: string
  nodeTypeId: string
  category?: string
  inputs?: { id: string; name: string }[]
  outputs?: { id: string; name: string }[]
  config?: Record<string, unknown>
}

export default function CustomNode({ data, selected }: NodeProps) {
  const nodeData = data as CustomNodeData
  const color = CATEGORY_COLORS[nodeData.category ?? 'custom'] ?? '#6B7280'
  const inputs = nodeData.inputs ?? []
  const outputs = nodeData.outputs ?? []

  return (
    <div
      style={{
        background: '#fff',
        border: `1.5px solid ${selected ? '#4F6FFF' : '#e2e4ea'}`,
        borderRadius: 8,
        boxShadow: selected
          ? '0 0 0 3px rgba(79,111,255,0.2)'
          : '0 2px 8px rgba(0,0,0,0.08)',
        width: 160,
        minHeight: 52,
        position: 'relative',
        transition: 'border-color 0.15s, box-shadow 0.15s',
      }}
    >
      {/* Top color bar */}
      <div
        style={{
          height: 4,
          background: color,
          borderRadius: '6px 6px 0 0',
        }}
      />

      {/* Content */}
      <div style={{ padding: '8px 12px 10px' }}>
        <div
          style={{
            fontSize: 11,
            fontWeight: 500,
            color: color,
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            marginBottom: 2,
          }}
        >
          {nodeData.category ?? 'custom'}
        </div>
        <div
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: '#1a1a2e',
            lineHeight: 1.3,
          }}
        >
          {nodeData.label}
        </div>
      </div>

      {/* Input handles (left side) */}
      {inputs.map((port, i) => (
        <Handle
          key={port.id}
          type="target"
          position={Position.Left}
          id={port.id}
          style={{
            top: `${((i + 1) / (inputs.length + 1)) * 100}%`,
            background: color,
            width: 9,
            height: 9,
            border: '2px solid #fff',
            boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
          }}
        />
      ))}

      {/* Output handles (right side) */}
      {outputs.map((port, i) => (
        <Handle
          key={port.id}
          type="source"
          position={Position.Right}
          id={port.id}
          style={{
            top: `${((i + 1) / (outputs.length + 1)) * 100}%`,
            background: color,
            width: 9,
            height: 9,
            border: '2px solid #fff',
            boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
          }}
        />
      ))}
    </div>
  )
}
