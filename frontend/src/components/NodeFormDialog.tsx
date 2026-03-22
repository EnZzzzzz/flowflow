import { useState, useEffect } from 'react'
import { X, Plus } from 'lucide-react'
import type { NodeTypeDefinition, NodePort } from '../types'

interface NodeFormDialogProps {
  open: boolean
  editingNode?: NodeTypeDefinition | null
  onClose: () => void
  onSave: (node: NodeTypeDefinition) => void
}

const CATEGORIES = [
  { value: 'input', label: '输入' },
  { value: 'transform', label: '转换' },
  { value: 'output', label: '输出' },
  { value: 'control', label: '控制' },
  { value: 'custom', label: '自定义' },
]

const PORT_TYPES = [
  { value: 'string', label: '字符串' },
  { value: 'number', label: '数字' },
  { value: 'boolean', label: '布尔' },
  { value: 'object', label: '对象' },
  { value: 'array', label: '数组' },
]

function genId() {
  return crypto.randomUUID()
}

export default function NodeFormDialog({
  open,
  editingNode,
  onClose,
  onSave,
}: NodeFormDialogProps) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState<NodeTypeDefinition['category']>('custom')
  const [inputs, setInputs] = useState<NodePort[]>([])
  const [outputs, setOutputs] = useState<NodePort[]>([])

  useEffect(() => {
    if (open) {
      if (editingNode) {
        setName(editingNode.name)
        setCategory(editingNode.category)
        setInputs(editingNode.inputs.map((p) => ({ ...p })))
        setOutputs(editingNode.outputs.map((p) => ({ ...p })))
      } else {
        setName('')
        setCategory('custom')
        setInputs([])
        setOutputs([])
      }
    }
  }, [open, editingNode])

  function addInput() {
    setInputs((prev) => [
      ...prev,
      { id: genId(), name: `输入${prev.length + 1}`, type: 'string' },
    ])
  }

  function addOutput() {
    setOutputs((prev) => [
      ...prev,
      { id: genId(), name: `输出${prev.length + 1}`, type: 'string' },
    ])
  }

  function removeInput(id: string) {
    setInputs((prev) => prev.filter((p) => p.id !== id))
  }

  function removeOutput(id: string) {
    setOutputs((prev) => prev.filter((p) => p.id !== id))
  }

  function updateInput(id: string, field: keyof NodePort, value: string) {
    setInputs((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    )
  }

  function updateOutput(id: string, field: keyof NodePort, value: string) {
    setOutputs((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    )
  }

  function handleSave() {
    if (!name.trim()) return
    const node: NodeTypeDefinition = {
      id: editingNode?.id ?? genId(),
      name: name.trim(),
      category,
      description: '',
      inputs,
      outputs,
      isBuiltin: false,
      color: category === 'input'
        ? '#6366F1'
        : category === 'transform'
        ? '#8B5CF6'
        : category === 'output'
        ? '#10B981'
        : category === 'control'
        ? '#F59E0B'
        : '#6B7280',
    }
    onSave(node)
    onClose()
  }

  if (!open) return null

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: 12,
          width: 520,
          maxHeight: '85vh',
          overflow: 'auto',
          boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            borderBottom: '1px solid #E5E7EB',
          }}
        >
          <span style={{ fontSize: 16, fontWeight: 600, color: '#111827' }}>
            {editingNode ? '编辑节点类型' : '新建节点类型'}
          </span>
          <button
            onClick={onClose}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 28,
              height: 28,
              border: 'none',
              background: 'transparent',
              borderRadius: 6,
              cursor: 'pointer',
              color: '#6B7280',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* 节点名称 */}
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              节点名称
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例如：数据清洗"
              style={{
                width: '100%',
                height: 36,
                padding: '0 12px',
                border: '1px solid #E5E7EB',
                borderRadius: 8,
                fontSize: 14,
                color: '#374151',
                outline: 'none',
                boxSizing: 'border-box',
              }}
              onFocus={(e) => { e.target.style.borderColor = '#6366F1' }}
              onBlur={(e) => { e.target.style.borderColor = '#E5E7EB' }}
            />
          </div>

          {/* 分类 */}
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
              节点分类
            </label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => setCategory(cat.value as NodeTypeDefinition['category'])}
                  style={{
                    padding: '6px 14px',
                    fontSize: 13,
                    fontWeight: 500,
                    borderRadius: 20,
                    border: '1px solid',
                    cursor: 'pointer',
                    transition: 'all 0.1s',
                    ...(category === cat.value
                      ? {
                          background: '#EEF2FF',
                          borderColor: '#C7D2FE',
                          color: '#4F46E5',
                        }
                      : {
                          background: '#fff',
                          borderColor: '#E5E7EB',
                          color: '#6B7280',
                        }),
                  }}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* 输入端口配置 */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>输入端口</span>
              <button
                onClick={addInput}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '4px 10px',
                  fontSize: 12,
                  fontWeight: 500,
                  background: '#EFF6FF',
                  border: '1px solid #BFDBFE',
                  borderRadius: 6,
                  color: '#3B82F6',
                  cursor: 'pointer',
                }}
              >
                <Plus size={12} />
                添加输入
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {inputs.map((port) => (
                <PortRow
                  key={port.id}
                  port={port}
                  onUpdate={(field, val) => updateInput(port.id, field, val)}
                  onRemove={() => removeInput(port.id)}
                />
              ))}
              {inputs.length === 0 && (
                <div style={{ fontSize: 12, color: '#9CA3AF', padding: '4px 0' }}>暂无可用输入端口</div>
              )}
            </div>
          </div>

          {/* 输出端口配置 */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>输出端口</span>
              <button
                onClick={addOutput}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '4px 10px',
                  fontSize: 12,
                  fontWeight: 500,
                  background: '#FDF2F8',
                  border: '1px solid #FBCFE8',
                  borderRadius: 6,
                  color: '#EC4899',
                  cursor: 'pointer',
                }}
              >
                <Plus size={12} />
                添加输出
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {outputs.map((port) => (
                <PortRow
                  key={port.id}
                  port={port}
                  onUpdate={(field, val) => updateOutput(port.id, field, val)}
                  onRemove={() => removeOutput(port.id)}
                />
              ))}
              {outputs.length === 0 && (
                <div style={{ fontSize: 12, color: '#9CA3AF', padding: '4px 0' }}>暂无可用输出端口</div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 10,
            padding: '14px 20px',
            borderTop: '1px solid #E5E7EB',
          }}
        >
          <button
            onClick={onClose}
            style={{
              padding: '8px 18px',
              fontSize: 14,
              fontWeight: 500,
              background: '#fff',
              border: '1px solid #E5E7EB',
              borderRadius: 8,
              color: '#374151',
              cursor: 'pointer',
            }}
          >
            取消
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim()}
            style={{
              padding: '8px 18px',
              fontSize: 14,
              fontWeight: 500,
              background: name.trim() ? '#6366F1' : '#E5E7EB',
              border: 'none',
              borderRadius: 8,
              color: '#fff',
              cursor: name.trim() ? 'pointer' : 'not-allowed',
            }}
          >
            保存
          </button>
        </div>
      </div>
    </div>
  )
}

interface PortRowProps {
  port: NodePort
  onUpdate: (field: keyof NodePort, value: string) => void
  onRemove: () => void
}

function PortRow({ port, onUpdate, onRemove }: PortRowProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      {/* 灰色圆点 */}
      <div
        style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: '#D1D5DB',
          flexShrink: 0,
        }}
      />
      {/* 名称 */}
      <input
        type="text"
        value={port.name}
        onChange={(e) => onUpdate('name', e.target.value)}
        style={{
          flex: 1,
          height: 30,
          padding: '0 8px',
          fontSize: 13,
          color: '#374151',
          border: '1px solid #E5E7EB',
          borderRadius: 6,
          outline: 'none',
        }}
        onFocus={(e) => { e.target.style.borderColor = '#6366F1' }}
        onBlur={(e) => { e.target.style.borderColor = '#E5E7EB' }}
      />
      {/* 类型 */}
      <select
        value={port.type}
        onChange={(e) => onUpdate('type', e.target.value)}
        style={{
          height: 30,
          padding: '0 6px',
          fontSize: 13,
          color: '#374151',
          border: '1px solid #E5E7EB',
          borderRadius: 6,
          outline: 'none',
          background: '#fff',
        }}
      >
        {PORT_TYPES.map((t) => (
          <option key={t.value} value={t.value}>{t.label}</option>
        ))}
      </select>
      {/* 删除 */}
      <button
        onClick={onRemove}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 26,
          height: 26,
          border: 'none',
          background: 'transparent',
          borderRadius: 4,
          cursor: 'pointer',
          color: '#9CA3AF',
          flexShrink: 0,
        }}
      >
        <X size={13} />
      </button>
    </div>
  )
}
