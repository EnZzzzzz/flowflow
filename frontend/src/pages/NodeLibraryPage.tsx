import { useState } from 'react'
import {
  Search, Plus, Edit2, Trash2,
  Zap, Globe, Code2, ListFilter, ToggleLeft, Mail, FileText, Boxes,
} from 'lucide-react'
import type { ForwardRefExoticComponent, RefAttributes } from 'react'
import type { LucideProps } from 'lucide-react'
import { useWorkflowStore } from '../store/workflowStore'
import type { NodeTypeDefinition } from '../types'
import LeftPanelTabBar from '../components/LeftPanelTabBar'
import NodeFormDialog from '../components/NodeFormDialog'

type LucideIcon = ForwardRefExoticComponent<LucideProps & RefAttributes<SVGSVGElement>>

const NODE_ICON_MAP: Record<string, LucideIcon> = {
  'webhook':      Zap,
  'http-request': Globe,
  'json-parser':  Code2,
  'data-filter':  ListFilter,
  'text-template':FileText,
  'condition':    ToggleLeft,
  'send-email':   Mail,
  'log':          Boxes,
}

const CATEGORY_LABELS: Record<string, string> = {
  input:     '输入',
  transform: '转换',
  output:    '输出',
  control:   '控制',
  custom:    '自定义',
}

const CATEGORY_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  input:     { bg: '#EEF2FF', text: '#6366F1', border: '#C7D2FE' },
  transform: { bg: '#F5F3FF', text: '#8B5CF6', border: '#DDD6FE' },
  output:    { bg: '#ECFDF5', text: '#10B981', border: '#A7F3D0' },
  control:   { bg: '#FFFBEB', text: '#F59E0B', border: '#FDE68A' },
  custom:    { bg: '#F3F4F6', text: '#6B7280', border: '#E5E7EB' },
}

const FILTER_CHIPS = ['全部', '输入', '转换', '输出', '控制', '自定义']

const CHIP_TO_CATEGORY: Record<string, string> = {
  '输入': 'input',
  '转换': 'transform',
  '输出': 'output',
  '控制': 'control',
  '自定义': 'custom',
}

export default function NodeLibraryPage() {
  const [search, setSearch] = useState('')
  const [activeChip, setActiveChip] = useState('全部')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingNode, setEditingNode] = useState<NodeTypeDefinition | null>(null)
  const { nodeTypes, deleteNodeType, addNodeType, updateNodeType } = useWorkflowStore()

  const filtered = nodeTypes.filter((nt) => {
    const matchSearch =
      !search || nt.name.toLowerCase().includes(search.toLowerCase())
    const matchCategory =
      activeChip === '全部' || nt.category === CHIP_TO_CATEGORY[activeChip]
    return matchSearch && matchCategory
  })

  function handleEdit(nt: NodeTypeDefinition) {
    setEditingNode(nt)
    setDialogOpen(true)
  }

  function handleDelete(nt: NodeTypeDefinition) {
    if (window.confirm(`确定删除自定义节点「${nt.name}」？`)) {
      deleteNodeType(nt.id)
    }
  }

  function handleCreate() {
    setEditingNode(null)
    setDialogOpen(true)
  }

  function handleSave(node: NodeTypeDefinition) {
    if (editingNode) {
      updateNodeType(node.id, node)
    } else {
      addNodeType(node)
    }
  }

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - var(--toolbar-height))', overflow: 'hidden' }}>
      {/* ── 左侧面板 ── */}
      <aside
        style={{
          width: 280,
          flexShrink: 0,
          borderRight: '1px solid #E5E7EB',
          display: 'flex',
          flexDirection: 'column',
          background: '#FAFAFA',
          overflow: 'hidden',
        }}
      >
        <LeftPanelTabBar activePage="nodes" />

        {/* 节点统计 */}
        <div style={{ padding: '8px 16px', flex: 1, overflow: 'auto' }}>
          <div style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 8, fontWeight: 500 }}>
            节点分类
          </div>
          {['input', 'transform', 'output', 'control', 'custom'].map((cat) => {
            const count = nodeTypes.filter((n) => n.category === cat).length
            const colors = CATEGORY_COLORS[cat]
            return (
              <button
                key={cat}
                onClick={() => setActiveChip(CATEGORY_LABELS[cat])}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  padding: '7px 10px',
                  marginBottom: 2,
                  background:
                    activeChip === CATEGORY_LABELS[cat] ? colors.bg : 'transparent',
                  border: 'none',
                  borderRadius: 6,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span style={{ fontSize: 13, color: '#374151' }}>
                  {CATEGORY_LABELS[cat]}
                </span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: colors.text,
                    background: colors.bg,
                    border: `1px solid ${colors.border}`,
                    borderRadius: 10,
                    padding: '1px 7px',
                  }}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      </aside>

      {/* ── 主内容区 ── */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* 顶部栏 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 24px',
            borderBottom: '1px solid #E5E7EB',
            flexShrink: 0,
            background: '#fff',
          }}
        >
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 600, color: '#111827', margin: 0 }}>
              节点库
            </h1>
            <p style={{ fontSize: 13, color: '#6B7280', margin: '2px 0 0' }}>
              共 {filtered.length} 个节点类型
            </p>
          </div>
          <button
            onClick={handleCreate}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 16px',
              background: '#6366F1',
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              fontSize: 14,
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            <Plus size={16} />
            新建节点类型
          </button>
        </div>

        {/* 搜索 + 分类 chip */}
        <div
          style={{
            padding: '12px 24px',
            borderBottom: '1px solid #F3F4F6',
            flexShrink: 0,
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          {/* 搜索框 */}
          <div
            style={{
              position: 'relative',
              width: 240,
              flexShrink: 0,
            }}
          >
            <Search
              size={15}
              style={{
                position: 'absolute',
                left: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#9CA3AF',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              placeholder="搜索节点类型..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                height: 36,
                paddingLeft: 32,
                paddingRight: 10,
                border: '1px solid #E5E7EB',
                borderRadius: 8,
                fontSize: 13,
                outline: 'none',
                color: '#374151',
                boxSizing: 'border-box',
              }}
              onFocus={(e) => { e.target.style.borderColor = '#6366F1' }}
              onBlur={(e) => { e.target.style.borderColor = '#E5E7EB' }}
            />
          </div>

          {/* 分类 chips */}
          <div style={{ display: 'flex', gap: 6 }}>
            {FILTER_CHIPS.map((chip) => {
              const isActive = activeChip === chip
              return (
                <button
                  key={chip}
                  onClick={() => setActiveChip(chip)}
                  style={{
                    padding: '5px 12px',
                    fontSize: 13,
                    fontWeight: isActive ? 500 : 400,
                    color: isActive ? '#fff' : '#6B7280',
                    background: isActive ? '#6366F1' : '#F3F4F6',
                    border: 'none',
                    borderRadius: 20,
                    cursor: 'pointer',
                    transition: 'background 0.1s, color 0.1s',
                  }}
                >
                  {chip}
                </button>
              )
            })}
          </div>
        </div>

        {/* 节点卡片网格 */}
        <div style={{ flex: 1, overflow: 'auto', padding: '20px 24px' }}>
          {filtered.length === 0 ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: 200,
                color: '#9CA3AF',
                fontSize: 14,
                gap: 8,
              }}
            >
              <Boxes size={32} color="#D1D5DB" />
              <span>无匹配节点类型</span>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: 12,
              }}
            >
              {filtered.map((nt) => (
                <NodeCard
                  key={nt.id}
                  nodeType={nt}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <NodeFormDialog
        open={dialogOpen}
        editingNode={editingNode}
        onClose={() => setDialogOpen(false)}
        onSave={handleSave}
      />
    </div>
  )
}

interface NodeCardProps {
  nodeType: NodeTypeDefinition
  onEdit: (nt: NodeTypeDefinition) => void
  onDelete: (nt: NodeTypeDefinition) => void
}

function NodeCard({ nodeType, onEdit, onDelete }: NodeCardProps) {
  const [hovered, setHovered] = useState(false)
  const Icon = NODE_ICON_MAP[nodeType.id] ?? Boxes
  const colors = CATEGORY_COLORS[nodeType.category] ?? CATEGORY_COLORS.custom
  const catLabel = CATEGORY_LABELS[nodeType.category] ?? nodeType.category

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: '#fff',
        border: `1px solid ${hovered ? colors.border : '#E5E7EB'}`,
        borderRadius: 10,
        padding: '14px 16px',
        transition: 'border-color 0.15s, box-shadow 0.15s',
        boxShadow: hovered ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      {/* 头部：图标 + 名称 + badge */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 8,
            background: colors.bg,
            border: `1px solid ${colors.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon size={18} color={colors.text} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: '#111827',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {nodeType.name}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
            {/* 分类 badge */}
            <span
              style={{
                fontSize: 11,
                fontWeight: 500,
                padding: '1px 8px',
                borderRadius: 10,
                background: colors.bg,
                color: colors.text,
                border: `1px solid ${colors.border}`,
              }}
            >
              {catLabel}
            </span>
            {/* 内置 / 自定义 badge */}
            <span
              style={{
                fontSize: 11,
                fontWeight: 500,
                padding: '1px 8px',
                borderRadius: 10,
                background: nodeType.isBuiltin ? '#F3F4F6' : '#F5F3FF',
                color: nodeType.isBuiltin ? '#6B7280' : '#8B5CF6',
                border: `1px solid ${nodeType.isBuiltin ? '#E5E7EB' : '#DDD6FE'}`,
              }}
            >
              {nodeType.isBuiltin ? '内置' : '自定义'}
            </span>
          </div>
        </div>
      </div>

      {/* 端口信息 */}
      <div
        style={{
          display: 'flex',
          gap: 8,
          padding: '8px 10px',
          background: '#F9FAFB',
          borderRadius: 6,
          fontSize: 12,
          color: '#6B7280',
        }}
      >
        <span>
          输入端口：
          <strong style={{ color: '#374151' }}>{nodeType.inputs.length}</strong>
        </span>
        <span style={{ color: '#D1D5DB' }}>|</span>
        <span>
          输出端口：
          <strong style={{ color: '#374151' }}>{nodeType.outputs.length}</strong>
        </span>
        {nodeType.inputs.length > 0 && (
          <span style={{ color: '#D1D5DB', marginLeft: 'auto', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {nodeType.inputs.map((p) => p.name).join('、')}
          </span>
        )}
      </div>

      {/* 操作按钮 */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          onClick={() => onEdit(nodeType)}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
            padding: '6px 0',
            background: '#F3F4F6',
            border: '1px solid #E5E7EB',
            borderRadius: 6,
            fontSize: 12,
            fontWeight: 500,
            color: '#374151',
            cursor: 'pointer',
          }}
        >
          <Edit2 size={13} />
          编辑
        </button>
        {!nodeType.isBuiltin && (
          <button
            onClick={() => onDelete(nodeType)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
              padding: '6px 12px',
              background: '#FEF2F2',
              border: '1px solid #FECACA',
              borderRadius: 6,
              fontSize: 12,
              fontWeight: 500,
              color: '#EF4444',
              cursor: 'pointer',
            }}
          >
            <Trash2 size={13} />
            删除
          </button>
        )}
      </div>
    </div>
  )
}
