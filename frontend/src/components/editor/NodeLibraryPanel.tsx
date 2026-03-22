import { useState } from 'react'
import { useWorkflowStore } from '../../store/workflowStore'
import type { NodeTypeDefinition } from '../../types'

const CATEGORY_LABELS: Record<string, string> = {
  input: '输入',
  transform: '转换',
  output: '输出',
  control: '控制',
  custom: '自定义',
}

const CATEGORY_COLORS: Record<string, string> = {
  input: '#6366F1',
  transform: '#8B5CF6',
  output: '#10B981',
  control: '#F59E0B',
  custom: '#6B7280',
}

const CATEGORY_ORDER = ['input', 'transform', 'output', 'control', 'custom']

function NodeCard({ nt, category }: { nt: NodeTypeDefinition; category: string }) {
  const [hovered, setHovered] = useState(false)
  const color = CATEGORY_COLORS[category] ?? '#6B7280'

  const onDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('application/reactflow', nt.id)
    e.dataTransfer.effectAllowed = 'move'
  }

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        margin: '2px 8px',
        padding: '6px 8px',
        borderRadius: 6,
        cursor: 'grab',
        display: 'flex',
        alignItems: 'center',
        gap: 7,
        fontSize: 12,
        color: '#1a1a2e',
        background: hovered ? '#f4f5ff' : 'transparent',
        border: `1px solid ${hovered ? '#d4d9ff' : 'transparent'}`,
        transition: 'background 0.1s, border-color 0.1s',
        userSelect: 'none',
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: color,
          flexShrink: 0,
        }}
      />
      <span style={{ flex: 1 }}>{nt.name}</span>
      {!nt.isBuiltin && (
        <span
          style={{
            fontSize: 9,
            background: '#f0f0f0',
            color: '#888',
            borderRadius: 3,
            padding: '1px 4px',
          }}
        >
          自定义
        </span>
      )}
    </div>
  )
}

export default function NodeLibraryPanel() {
  const [search, setSearch] = useState('')
  const allNodeTypes = useWorkflowStore((s) => s.nodeTypes)

  const filtered = allNodeTypes.filter((n) =>
    n.name.toLowerCase().includes(search.toLowerCase())
  )

  const grouped = filtered.reduce<Record<string, NodeTypeDefinition[]>>((acc, nt) => {
    if (!acc[nt.category]) acc[nt.category] = []
    acc[nt.category].push(nt)
    return acc
  }, {})

  const orderedCategories = [
    ...CATEGORY_ORDER.filter((c) => grouped[c]),
    ...Object.keys(grouped).filter((c) => !CATEGORY_ORDER.includes(c)),
  ]

  return (
    <div
      style={{
        width: 200,
        flexShrink: 0,
        borderRight: '1px solid #e2e4ea',
        background: '#fff',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '10px 10px 8px',
          borderBottom: '1px solid #e2e4ea',
          fontSize: 12,
          fontWeight: 600,
          color: '#888',
        }}
      >
        节点库
      </div>

      {/* Search */}
      <div style={{ padding: '6px 8px', borderBottom: '1px solid #f0f0f0' }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="搜索节点..."
          style={{
            width: '100%',
            padding: '5px 8px',
            border: '1px solid #e2e4ea',
            borderRadius: 5,
            fontSize: 12,
            outline: 'none',
            boxSizing: 'border-box',
            color: '#1a1a2e',
          }}
        />
      </div>

      {/* Node list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '6px 0' }}>
        {orderedCategories.length === 0 ? (
          <div
            style={{
              padding: '20px 10px',
              fontSize: 12,
              color: '#aaa',
              textAlign: 'center',
            }}
          >
            无匹配节点
          </div>
        ) : (
          orderedCategories.map((cat) => (
            <div key={cat}>
              <div
                style={{
                  padding: '6px 10px 3px',
                  fontSize: 10,
                  fontWeight: 700,
                  color: CATEGORY_COLORS[cat] ?? '#888',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                }}
              >
                {CATEGORY_LABELS[cat] ?? cat}
              </div>
              {grouped[cat].map((nt) => (
                <NodeCard key={nt.id} nt={nt} category={cat} />
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
