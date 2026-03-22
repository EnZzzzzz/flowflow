import { useState } from 'react'
import { useWorkflowStore } from '../../store/workflowStore'
import type { NodeTypeDefinition } from '../../types'
import LeftPanelTabBar from '../LeftPanelTabBar'
import {
  Zap, Globe, Code, Filter, FileText, GitBranch, Mail, Terminal,
  ArrowDownToLine, Shuffle, Upload, Puzzle,
  type LucideProps,
} from 'lucide-react'
import type { ForwardRefExoticComponent, RefAttributes } from 'react'

type LucideIcon = ForwardRefExoticComponent<LucideProps & RefAttributes<SVGSVGElement>>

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

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  input: ArrowDownToLine,
  transform: Shuffle,
  output: Upload,
  control: GitBranch,
  custom: Puzzle,
}

const NODE_ICONS: Record<string, LucideIcon> = {
  'webhook': Zap,
  'http-request': Globe,
  'json-parser': Code,
  'data-filter': Filter,
  'text-template': FileText,
  'condition': GitBranch,
  'send-email': Mail,
  'log': Terminal,
}

const CATEGORY_ORDER = ['input', 'transform', 'output', 'control', 'custom']

function NodeCard({ nt, category }: { nt: NodeTypeDefinition; category: string }) {
  const [hovered, setHovered] = useState(false)
  const color = CATEGORY_COLORS[category] ?? '#6B7280'
  const IconComponent = NODE_ICONS[nt.id] ?? FileText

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
        margin: '3px 8px',
        padding: '8px 10px',
        borderRadius: 8,
        cursor: 'grab',
        display: 'flex',
        alignItems: 'center',
        gap: 9,
        fontSize: 13,
        color: '#111827',
        background: hovered ? `${color}08` : '#fff',
        border: `1px solid ${hovered ? color : '#E5E7EB'}`,
        transition: 'background 0.12s, border-color 0.12s',
        userSelect: 'none',
      }}
    >
      <span
        style={{
          width: 28,
          height: 28,
          borderRadius: 6,
          background: `${color}18`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <IconComponent size={15} style={{ color }} />
      </span>
      <span style={{ flex: 1, fontWeight: 500 }}>{nt.name}</span>
      {!nt.isBuiltin && (
        <span
          style={{
            fontSize: 9,
            background: '#EDE9FE',
            color: '#7C3AED',
            borderRadius: 3,
            padding: '1px 5px',
            fontWeight: 600,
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
        width: 280,
        flexShrink: 0,
        borderRight: '1px solid #e2e4ea',
        background: '#F9FAFB',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Tab bar */}
      <LeftPanelTabBar activePage="nodes" />

      {/* Search */}
      <div style={{ padding: '8px 8px 6px', borderBottom: '1px solid #f0f0f0' }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="搜索节点..."
          style={{
            width: '100%',
            padding: '6px 10px',
            border: '1px solid #e2e4ea',
            borderRadius: 6,
            fontSize: 12,
            outline: 'none',
            boxSizing: 'border-box',
            color: '#374151',
            background: '#fff',
          }}
        />
      </div>

      {/* Node list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '6px 0 10px' }}>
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
          orderedCategories.map((cat) => {
            const CatIcon = CATEGORY_ICONS[cat] ?? FileText
            const catColor = CATEGORY_COLORS[cat] ?? '#6B7280'
            return (
              <div key={cat}>
                <div
                  style={{
                    padding: '10px 12px 4px',
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#374151',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <CatIcon size={13} style={{ color: catColor }} />
                  {CATEGORY_LABELS[cat] ?? cat}
                </div>
                {grouped[cat].map((nt) => (
                  <NodeCard key={nt.id} nt={nt} category={cat} />
                ))}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
