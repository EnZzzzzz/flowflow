import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { useWorkflowStore } from '../../store/workflowStore'
import type { Node, Edge } from '@xyflow/react'

const CATEGORY_COLORS: Record<string, string> = {
  input: '#6366F1',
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

export default function PropsPanel() {
  const selectedNodeId = useWorkflowStore((s) => s.selectedNodeId)
  const selectedEdgeId = useWorkflowStore((s) => s.selectedEdgeId)
  const canvasNodes = useWorkflowStore((s) => s.canvasNodes)
  const canvasEdges = useWorkflowStore((s) => s.canvasEdges)
  const updateNodeLabel = useWorkflowStore((s) => s.updateNodeLabel)
  const updateNodeConfig = useWorkflowStore((s) => s.updateNodeConfig)
  const onNodesChange = useWorkflowStore((s) => s.onNodesChange)
  const setSelectedNode = useWorkflowStore((s) => s.setSelectedNode)
  const nodeTypes = useWorkflowStore((s) => s.nodeTypes)

  const selectedNode = canvasNodes.find((n) => n.id === selectedNodeId) as Node | undefined
  const selectedEdge = canvasEdges.find((e) => e.id === selectedEdgeId) as Edge | undefined

  const [newConfigKey, setNewConfigKey] = useState('')
  const [newConfigVal, setNewConfigVal] = useState('')

  // Empty state
  if (!selectedNode && !selectedEdge) {
    return (
      <div
        style={{
          width: 300,
          flexShrink: 0,
          borderLeft: '1px solid #e2e4ea',
          background: '#fff',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#bbb',
          fontSize: 13,
          gap: 8,
        }}
      >
        <svg width="32" height="32" fill="none" viewBox="0 0 24 24">
          <rect x="3" y="3" width="18" height="18" rx="3" stroke="#ddd" strokeWidth="1.5" />
          <line x1="7" y1="8" x2="17" y2="8" stroke="#ddd" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="7" y1="12" x2="14" y2="12" stroke="#ddd" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="7" y1="16" x2="11" y2="16" stroke="#ddd" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <span>选择节点或连线查看属性</span>
      </div>
    )
  }

  // Edge selected
  if (selectedEdge) {
    const sourceNode = canvasNodes.find((n) => n.id === selectedEdge.source)
    const targetNode = canvasNodes.find((n) => n.id === selectedEdge.target)
    const sourceData = sourceNode?.data as CustomNodeData | undefined
    const targetData = targetNode?.data as CustomNodeData | undefined

    return (
      <div
        style={{
          width: 300,
          flexShrink: 0,
          borderLeft: '1px solid #e2e4ea',
          background: '#fff',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <PanelHeader title="连线属性" />
        <div style={{ padding: '12px 16px', flex: 1, overflow: 'auto' }}>
          <FieldRow label="连线 ID">
            <span style={{ fontSize: 12, color: '#6b7280', fontFamily: 'monospace' }}>
              {selectedEdge.id}
            </span>
          </FieldRow>

          <FieldRow label="源节点">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: CATEGORY_COLORS[(sourceData?.category as string) ?? 'custom'],
                  flexShrink: 0,
                }}
              />
              <span style={{ fontSize: 13, color: '#1a1a2e' }}>
                {sourceData?.label ?? selectedEdge.source}
              </span>
            </div>
          </FieldRow>

          {selectedEdge.sourceHandle && (
            <FieldRow label="源端口">
              <span style={{ fontSize: 13, color: '#1a1a2e' }}>{selectedEdge.sourceHandle}</span>
            </FieldRow>
          )}

          <FieldRow label="目标节点">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: CATEGORY_COLORS[(targetData?.category as string) ?? 'custom'],
                  flexShrink: 0,
                }}
              />
              <span style={{ fontSize: 13, color: '#1a1a2e' }}>
                {targetData?.label ?? selectedEdge.target}
              </span>
            </div>
          </FieldRow>

          {selectedEdge.targetHandle && (
            <FieldRow label="目标端口">
              <span style={{ fontSize: 13, color: '#1a1a2e' }}>{selectedEdge.targetHandle}</span>
            </FieldRow>
          )}
        </div>
      </div>
    )
  }

  // Node selected
  if (selectedNode) {
    const nodeData = selectedNode.data as CustomNodeData
    const nodeDef = nodeTypes.find((t) => t.id === nodeData.nodeTypeId)
    const color = CATEGORY_COLORS[nodeData.category ?? 'custom'] ?? '#6b7280'
    const config = (nodeData.config ?? {}) as Record<string, unknown>

    const handleAddConfig = () => {
      if (!newConfigKey.trim()) return
      updateNodeConfig(selectedNode.id, { ...config, [newConfigKey.trim()]: newConfigVal })
      setNewConfigKey('')
      setNewConfigVal('')
    }

    const handleDeleteConfig = (key: string) => {
      const next = { ...config }
      delete next[key]
      updateNodeConfig(selectedNode.id, next)
    }

    const handleConfigValueChange = (key: string, value: string) => {
      updateNodeConfig(selectedNode.id, { ...config, [key]: value })
    }

    const handleDeleteNode = () => {
      onNodesChange([{ type: 'remove', id: selectedNode.id }])
      setSelectedNode(null)
    }

    return (
      <div
        style={{
          width: 300,
          flexShrink: 0,
          borderLeft: '1px solid #e2e4ea',
          background: '#fff',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <PanelHeader title="节点属性" />

        <div style={{ flex: 1, overflow: 'auto', padding: '12px 16px' }}>
          {/* Node label */}
          <SectionLabel>基本信息</SectionLabel>
          <div style={{ marginBottom: 16 }}>
            <FieldLabel>节点名称</FieldLabel>
            <input
              value={nodeData.label}
              onChange={(e) => updateNodeLabel(selectedNode.id, e.target.value)}
              style={{
                width: '100%',
                padding: '6px 10px',
                border: '1px solid #e2e4ea',
                borderRadius: 6,
                fontSize: 13,
                color: '#1a1a2e',
                boxSizing: 'border-box',
                outline: 'none',
                transition: 'border-color 0.15s',
              }}
              onFocus={(e) => (e.target.style.borderColor = '#6366F1')}
              onBlur={(e) => (e.target.style.borderColor = '#e2e4ea')}
            />
          </div>

          {/* Type badge */}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 16 }}>
            <span
              style={{
                padding: '2px 8px',
                borderRadius: 20,
                fontSize: 11,
                fontWeight: 600,
                background: color + '20',
                color: color,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
              }}
            >
              {nodeData.category ?? 'custom'}
            </span>
            <span style={{ fontSize: 12, color: '#6b7280' }}>
              {nodeDef?.name ?? nodeData.nodeTypeId}
            </span>
          </div>

          {/* Ports */}
          {(nodeData.inputs?.length ?? 0) > 0 && (
            <div style={{ marginBottom: 12 }}>
              <FieldLabel>输入端口</FieldLabel>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {nodeData.inputs?.map((port) => (
                  <div
                    key={port.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 12,
                      color: '#6b7280',
                    }}
                  >
                    <span
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        background: color,
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ fontWeight: 500, color: '#374151' }}>{port.name}</span>
                    <span style={{ color: '#9ca3af' }}>({port.type})</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(nodeData.outputs?.length ?? 0) > 0 && (
            <div style={{ marginBottom: 16 }}>
              <FieldLabel>输出端口</FieldLabel>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {nodeData.outputs?.map((port) => (
                  <div
                    key={port.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 12,
                      color: '#6b7280',
                    }}
                  >
                    <span
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        background: color,
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ fontWeight: 500, color: '#374151' }}>{port.name}</span>
                    <span style={{ color: '#9ca3af' }}>({port.type})</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Config */}
          <SectionLabel>配置项</SectionLabel>
          {Object.keys(config).length === 0 && (
            <p style={{ fontSize: 12, color: '#9ca3af', margin: '0 0 12px' }}>暂无配置项</p>
          )}

          {Object.entries(config).map(([key, value]) => (
            <div
              key={key}
              style={{
                display: 'flex',
                gap: 6,
                alignItems: 'center',
                marginBottom: 8,
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontFamily: 'monospace',
                  color: '#8B5CF6',
                  minWidth: 60,
                  maxWidth: 80,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
                title={key}
              >
                {key}
              </span>
              <input
                value={String(value ?? '')}
                onChange={(e) => handleConfigValueChange(key, e.target.value)}
                style={{
                  flex: 1,
                  padding: '4px 8px',
                  border: '1px solid #e2e4ea',
                  borderRadius: 4,
                  fontSize: 12,
                  color: '#374151',
                  outline: 'none',
                  minWidth: 0,
                }}
                onFocus={(e) => (e.target.style.borderColor = '#6366F1')}
                onBlur={(e) => (e.target.style.borderColor = '#e2e4ea')}
              />
              <button
                onClick={() => handleDeleteConfig(key)}
                style={{
                  padding: '3px 6px',
                  background: 'none',
                  border: '1px solid #e2e4ea',
                  borderRadius: 4,
                  cursor: 'pointer',
                  color: '#9ca3af',
                  fontSize: 14,
                  lineHeight: 1,
                  flexShrink: 0,
                }}
                title="删除"
              >
                ×
              </button>
            </div>
          ))}

          {/* Add config row */}
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 4, marginBottom: 16 }}>
            <input
              value={newConfigKey}
              onChange={(e) => setNewConfigKey(e.target.value)}
              placeholder="key"
              style={{
                flex: 1,
                padding: '4px 8px',
                border: '1px solid #e2e4ea',
                borderRadius: 4,
                fontSize: 12,
                outline: 'none',
                minWidth: 0,
                fontFamily: 'monospace',
              }}
              onFocus={(e) => (e.target.style.borderColor = '#6366F1')}
              onBlur={(e) => (e.target.style.borderColor = '#e2e4ea')}
              onKeyDown={(e) => e.key === 'Enter' && handleAddConfig()}
            />
            <input
              value={newConfigVal}
              onChange={(e) => setNewConfigVal(e.target.value)}
              placeholder="value"
              style={{
                flex: 1,
                padding: '4px 8px',
                border: '1px solid #e2e4ea',
                borderRadius: 4,
                fontSize: 12,
                outline: 'none',
                minWidth: 0,
              }}
              onFocus={(e) => (e.target.style.borderColor = '#6366F1')}
              onBlur={(e) => (e.target.style.borderColor = '#e2e4ea')}
              onKeyDown={(e) => e.key === 'Enter' && handleAddConfig()}
            />
            <button
              onClick={handleAddConfig}
              style={{
                padding: '4px 8px',
                background: '#6366F1',
                border: 'none',
                borderRadius: 4,
                cursor: 'pointer',
                color: '#fff',
                fontSize: 13,
                fontWeight: 600,
                flexShrink: 0,
              }}
              title="添加"
            >
              +
            </button>
          </div>
        </div>

        {/* Delete node button */}
        <div
          style={{
            padding: '12px 16px',
            borderTop: '1px solid #e2e4ea',
            flexShrink: 0,
          }}
        >
          <button
            onClick={handleDeleteNode}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              padding: '8px 0',
              background: '#FEF2F2',
              border: '1px solid #FECACA',
              borderRadius: 6,
              cursor: 'pointer',
              color: '#EF4444',
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            <Trash2 size={14} />
            删除节点
          </button>
        </div>
      </div>
    )
  }

  return null
}

function PanelHeader({ title }: { title: string }) {
  return (
    <div
      style={{
        padding: '0 16px',
        height: 44,
        borderBottom: '1px solid #e2e4ea',
        display: 'flex',
        alignItems: 'center',
        flexShrink: 0,
      }}
    >
      <span
        style={{
          fontSize: 13,
          fontWeight: 600,
          color: '#1a1a2e',
        }}
      >
        {title}
      </span>
    </div>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        fontSize: 11,
        fontWeight: 600,
        color: '#9ca3af',
        textTransform: 'uppercase',
        letterSpacing: '0.06em',
        marginBottom: 8,
        marginTop: 4,
      }}
    >
      {children}
    </div>
  )
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        fontSize: 11,
        color: '#6b7280',
        marginBottom: 4,
        fontWeight: 500,
      }}
    >
      {children}
    </div>
  )
}

function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div
        style={{
          fontSize: 11,
          color: '#9ca3af',
          marginBottom: 3,
          fontWeight: 500,
        }}
      >
        {label}
      </div>
      {children}
    </div>
  )
}
