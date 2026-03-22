import { useState, useCallback } from 'react'
import type { WorkflowRun } from '../types'
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react'

interface PipelineNode {
  id: string
  name: string
  category: string
  color: string
  status: 'completed' | 'running' | 'pending'
}

const CATEGORY_COLORS: Record<string, string> = {
  input: '#6366F1',
  transform: '#8B5CF6',
  output: '#10B981',
  control: '#F59E0B',
  custom: '#6B7280',
}

// Mock pipeline nodes for each run (simulate 3-step execution)
const MOCK_PIPELINES: Record<string, PipelineNode[]> = {
  'run-1': [
    { id: 'p1-1', name: '接收订单事件', category: 'input', color: CATEGORY_COLORS['input'], status: 'completed' },
    { id: 'p1-2', name: '库存检查', category: 'transform', color: CATEGORY_COLORS['transform'], status: 'completed' },
    { id: 'p1-3', name: '支付验证', category: 'transform', color: CATEGORY_COLORS['transform'], status: 'running' },
    { id: 'p1-4', name: '发货通知', category: 'output', color: CATEGORY_COLORS['output'], status: 'pending' },
  ],
  'run-2': [
    { id: 'p2-1', name: '用户注册', category: 'input', color: CATEGORY_COLORS['input'], status: 'completed' },
    { id: 'p2-2', name: '创建工作区', category: 'transform', color: CATEGORY_COLORS['transform'], status: 'running' },
    { id: 'p2-3', name: '发送欢迎邮件', category: 'output', color: CATEGORY_COLORS['output'], status: 'pending' },
  ],
  'run-3': [
    { id: 'p3-1', name: '拉取外部数据', category: 'input', color: CATEGORY_COLORS['input'], status: 'completed' },
    { id: 'p3-2', name: '数据清洗', category: 'transform', color: CATEGORY_COLORS['transform'], status: 'completed' },
    { id: 'p3-3', name: '数据对比', category: 'transform', color: CATEGORY_COLORS['transform'], status: 'completed' },
    { id: 'p3-4', name: '增量更新', category: 'output', color: CATEGORY_COLORS['output'], status: 'running' },
    { id: 'p3-5', name: '写入数据库', category: 'output', color: CATEGORY_COLORS['output'], status: 'pending' },
  ],
  'run-4': [
    { id: 'p4-1', name: '读取用户数据', category: 'input', color: CATEGORY_COLORS['input'], status: 'pending' },
    { id: 'p4-2', name: '验证权限', category: 'control', color: CATEGORY_COLORS['control'], status: 'pending' },
    { id: 'p4-3', name: '处理请求', category: 'transform', color: CATEGORY_COLORS['transform'], status: 'pending' },
  ],
  'run-5': [
    { id: 'p5-1', name: '定时触发', category: 'input', color: CATEGORY_COLORS['input'], status: 'pending' },
    { id: 'p5-2', name: '数据抽取', category: 'transform', color: CATEGORY_COLORS['transform'], status: 'pending' },
    { id: 'p5-3', name: '数据转换', category: 'transform', color: CATEGORY_COLORS['transform'], status: 'pending' },
    { id: 'p5-4', name: '写入目标', category: 'output', color: CATEGORY_COLORS['output'], status: 'pending' },
    { id: 'p5-5', name: '发送报告', category: 'output', color: CATEGORY_COLORS['output'], status: 'pending' },
  ],
}

const STATUS_DOT_COLORS: Record<PipelineNode['status'], string> = {
  completed: '#10B981',
  running: '#3B82F6',
  pending: '#D1D5DB',
}

interface PipelineNodeCardProps {
  node: PipelineNode
  isCurrent: boolean
}

function PipelineNodeCard({ node, isCurrent }: PipelineNodeCardProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 8,
        flexShrink: 0,
      }}
    >
      {/* Node card */}
      <div
        style={{
          width: 160,
          background: '#fff',
          borderRadius: 10,
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          border: `2px solid ${isCurrent ? '#3B82F6' : '#E5E7EB'}`,
          overflow: 'hidden',
          transition: 'border-color 0.2s',
        }}
      >
        {/* Colored top border */}
        <div
          style={{
            height: 4,
            background: node.color,
          }}
        />
        {/* Card content */}
        <div style={{ padding: '12px 14px' }}>
          {/* Node name */}
          <div
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: '#111827',
              marginBottom: 8,
              textAlign: 'center',
            }}
          >
            {node.name}
          </div>
          {/* Status dots row */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 4 }}>
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: STATUS_DOT_COLORS[node.status],
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Connector dot below card */}
      {isCurrent && (
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: '#3B82F6',
            animation: 'pulse 1.5s infinite',
          }}
        />
      )}
    </div>
  )
}

function ConnectorLine({ fromColor, toColor }: { fromColor: string; toColor: string }) {
  return (
    <div
      style={{
        width: 40,
        height: 2,
        background: '#E5E7EB',
        flexShrink: 0,
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      {/* From dot */}
      <div
        style={{
          position: 'absolute',
          left: -5,
          width: 10,
          height: 10,
          borderRadius: '50%',
          background: fromColor,
        }}
      />
      {/* Arrow */}
      <div
        style={{
          position: 'absolute',
          right: -4,
          width: 0,
          height: 0,
          borderTop: '4px solid transparent',
          borderBottom: '4px solid transparent',
          borderLeft: '6px solid #D1D5DB',
        }}
      />
    </div>
  )
}

interface ZoomControlProps {
  onZoomIn: () => void
  onZoomOut: () => void
  onReset: () => void
}

function ZoomControls({ onZoomIn, onZoomOut, onReset }: ZoomControlProps) {
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 16,
        right: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        background: '#fff',
        borderRadius: 8,
        boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
        border: '1px solid #E5E7EB',
        padding: 4,
      }}
    >
      <button
        onClick={onZoomIn}
        style={{
          width: 28,
          height: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'transparent',
          border: 'none',
          borderRadius: 4,
          cursor: 'pointer',
          color: '#374151',
        }}
        title="放大"
      >
        <ZoomIn size={14} />
      </button>
      <button
        onClick={onZoomOut}
        style={{
          width: 28,
          height: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'transparent',
          border: 'none',
          borderRadius: 4,
          cursor: 'pointer',
          color: '#374151',
        }}
        title="缩小"
      >
        <ZoomOut size={14} />
      </button>
      <button
        onClick={onReset}
        style={{
          width: 28,
          height: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'transparent',
          border: 'none',
          borderRadius: 4,
          cursor: 'pointer',
          color: '#374151',
        }}
        title="重置"
      >
        <Maximize2 size={14} />
      </button>
    </div>
  )
}

interface PipelineCanvasProps {
  run: WorkflowRun
}

export default function PipelineCanvas({ run }: PipelineCanvasProps) {
  const pipeline = MOCK_PIPELINES[run.id] || MOCK_PIPELINES['run-1']
  const [scale, setScale] = useState(1)

  const currentNodeId = pipeline.find((n) => n.status === 'running')?.id

  const handleZoomIn = useCallback(() => setScale((s) => Math.min(s + 0.1, 2)), [])
  const handleZoomOut = useCallback(() => setScale((s) => Math.max(s - 0.1, 0.5)), [])
  const handleReset = useCallback(() => setScale(1), [])

  return (
    <div
      style={{
        flex: 1,
        position: 'relative',
        overflow: 'hidden',
        background: '#F9FAFB',
      }}
    >
      {/* Pipeline header */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 48,
          borderBottom: '1px solid #E5E7EB',
          background: '#fff',
          display: 'flex',
          alignItems: 'center',
          padding: '0 20px',
          gap: 12,
          zIndex: 1,
        }}
      >
        <span style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>执行管道</span>
        <span
          style={{
            fontSize: 12,
            color: '#6B7280',
            background: '#F3F4F6',
            padding: '2px 8px',
            borderRadius: 10,
          }}
        >
          {run.workflowName}
        </span>
        <span
          style={{
            fontSize: 11,
            color: '#3B82F6',
            fontWeight: 500,
          }}
        >
          {run.completedSteps}/{run.totalSteps} 步骤完成
        </span>
      </div>

      {/* Scrollable pipeline area */}
      <div
        style={{
          position: 'absolute',
          top: 48,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflowX: 'auto',
          overflowY: 'auto',
          padding: '20px',
        }}
      >
        {/* Pipeline flow */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 0,
            transform: `scale(${scale})`,
            transformOrigin: 'center center',
            transition: 'transform 0.2s',
          }}
        >
          {pipeline.map((node, index) => (
            <div
              key={node.id}
              style={{
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <PipelineNodeCard node={node} isCurrent={node.id === currentNodeId} />
              {index < pipeline.length - 1 && (
                <ConnectorLine
                  fromColor={STATUS_DOT_COLORS[node.status]}
                  toColor={STATUS_DOT_COLORS[pipeline[index + 1].status]}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Zoom controls */}
      <ZoomControls onZoomIn={handleZoomIn} onZoomOut={handleZoomOut} onReset={handleReset} />
    </div>
  )
}
