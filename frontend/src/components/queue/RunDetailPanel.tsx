import { useRef, useEffect } from 'react'
import type { WorkflowRun } from '../../types'
import { X, Link, Pause, XCircle, CheckCircle2, Clock } from 'lucide-react'

const STATUS_LABELS: Record<WorkflowRun['status'], string> = {
  running: '运行中',
  pending: '等待中',
  success: '成功',
  failed: '失败',
}

const STATUS_COLORS: Record<WorkflowRun['status'], string> = {
  running: '#3B82F6',
  pending: '#9CA3AF',
  success: '#10B981',
  failed: '#EF4444',
}

// Mock execution steps for display
const MOCK_STEPS: Record<string, Array<{ id: string; name: string; status: 'completed' | 'running' | 'pending' }>> = {
  'run-1': [
    { id: 'step-1', name: '接收订单事件', status: 'completed' },
    { id: 'step-2', name: '库存检查', status: 'completed' },
    { id: 'step-3', name: '支付验证', status: 'running' },
    { id: 'step-4', name: '发货通知', status: 'pending' },
  ],
  'run-2': [
    { id: 'step-1', name: '用户注册', status: 'completed' },
    { id: 'step-2', name: '创建工作区', status: 'running' },
    { id: 'step-3', name: '发送欢迎邮件', status: 'pending' },
  ],
  'run-3': [
    { id: 'step-1', name: '拉取外部数据', status: 'completed' },
    { id: 'step-2', name: '数据清洗', status: 'completed' },
    { id: 'step-3', name: '数据对比', status: 'completed' },
    { id: 'step-4', name: '增量更新', status: 'running' },
    { id: 'step-5', name: '写入数据库', status: 'pending' },
  ],
  'run-4': [
    { id: 'step-1', name: '读取用户数据', status: 'pending' },
    { id: 'step-2', name: '验证权限', status: 'pending' },
    { id: 'step-3', name: '处理请求', status: 'pending' },
  ],
  'run-5': [
    { id: 'step-1', name: '定时触发', status: 'pending' },
    { id: 'step-2', name: '数据抽取', status: 'pending' },
    { id: 'step-3', name: '数据转换', status: 'pending' },
    { id: 'step-4', name: '写入目标', status: 'pending' },
    { id: 'step-5', name: '发送报告', status: 'pending' },
  ],
}

const LOG_LEVEL_COLORS: Record<string, string> = {
  info: '#10B981',
  warn: '#F59E0B',
  error: '#EF4444',
}

const LOG_LEVEL_PREFIX: Record<string, string> = {
  info: 'INFO',
  warn: 'WARN',
  error: 'ERROR',
}

interface RunDetailPanelProps {
  run: WorkflowRun
  onClose: () => void
}

export default function RunDetailPanel({ run, onClose }: RunDetailPanelProps) {
  const logsEndRef = useRef<HTMLDivElement>(null)

  // Auto-scroll logs to bottom on new entries
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [run.logs.length])

  const steps = MOCK_STEPS[run.id] || MOCK_STEPS['run-1']
  const progressPercent = (run.completedSteps / run.totalSteps) * 100

  function formatDuration(startedAt?: string, finishedAt?: string) {
    if (!startedAt) return '--'
    const start = new Date(startedAt).getTime()
    const end = finishedAt ? new Date(finishedAt).getTime() : Date.now()
    const diff = Math.floor((end - start) / 1000)
    if (diff < 60) return `${diff}秒`
    const mins = Math.floor(diff / 60)
    const secs = diff % 60
    return `${mins}分${secs}秒`
  }

  function formatStartTime(iso?: string) {
    if (!iso) return '--'
    return new Date(iso).toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  }

  return (
    <div
      style={{
        width: 300,
        flexShrink: 0,
        borderLeft: '1px solid #E5E7EB',
        background: '#fff',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          height: 48,
          borderBottom: '1px solid #E5E7EB',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px',
          flexShrink: 0,
        }}
      >
        <span style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>任务详情</span>
        <button
          onClick={onClose}
          style={{
            width: 28,
            height: 28,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'transparent',
            border: 'none',
            borderRadius: 6,
            cursor: 'pointer',
            color: '#6B7280',
          }}
        >
          <X size={16} />
        </button>
      </div>

      {/* Scrollable content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
        {/* Info section */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 10 }}>基本信息</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
              <span style={{ color: '#6B7280' }}>任务ID</span>
              <span style={{ color: '#111827', fontFamily: 'monospace', fontSize: 11 }}>{run.id}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
              <span style={{ color: '#6B7280' }}>开始时间</span>
              <span style={{ color: '#111827' }}>{formatStartTime(run.startedAt)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
              <span style={{ color: '#6B7280' }}>耗时</span>
              <span style={{ color: '#111827' }}>{formatDuration(run.startedAt)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
              <span style={{ color: '#6B7280' }}>操作者</span>
              <span style={{ color: '#111827' }}>系统</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
              <span style={{ color: '#6B7280' }}>状态</span>
              <span
                style={{
                  color: STATUS_COLORS[run.status],
                  fontWeight: 500,
                  fontSize: 12,
                }}
              >
                {STATUS_LABELS[run.status]}
              </span>
            </div>
          </div>
        </div>

        {/* Execution steps section */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 10 }}>执行步骤</div>

          {/* Progress bar */}
          <div
            style={{
              height: 6,
              background: '#E5E7EB',
              borderRadius: 3,
              marginBottom: 12,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${progressPercent}%`,
                background: STATUS_COLORS[run.status],
                borderRadius: 3,
                transition: 'width 0.3s',
              }}
            />
          </div>

          {/* Steps list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {steps.map((step, index) => (
              <div
                key={step.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 10px',
                  borderRadius: 6,
                  background: step.status === 'running' ? '#EFF6FF' : '#F9FAFB',
                  border: `1px solid ${step.status === 'running' ? '#3B82F6' : 'transparent'}`,
                  cursor: 'pointer',
                }}
              >
                {/* Status icon */}
                {step.status === 'completed' ? (
                  <CheckCircle2 size={14} color="#10B981" />
                ) : step.status === 'running' ? (
                  <div
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: '50%',
                      background: '#3B82F6',
                      animation: 'pulse 1.5s infinite',
                    }}
                  />
                ) : (
                  <Clock size={14} color="#D1D5DB" />
                )}

                {/* Step name */}
                <span
                  style={{
                    flex: 1,
                    fontSize: 12,
                    color: step.status === 'pending' ? '#9CA3AF' : '#111827',
                    fontWeight: step.status === 'running' ? 500 : 400,
                  }}
                >
                  {step.name}
                </span>

                {/* Link icon */}
                <Link size={12} color={step.status === 'pending' ? '#D1D5DB' : '#6366F1'} />
              </div>
            ))}
          </div>
        </div>

        {/* Logs section */}
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 10 }}>执行日志</div>
          <div
            style={{
              background: '#0F172A',
              borderRadius: 8,
              padding: '12px',
              height: 200,
              overflowY: 'auto',
              fontFamily: 'monospace',
              fontSize: 11,
              lineHeight: 1.7,
            }}
          >
            {run.logs.length === 0 ? (
              <div style={{ color: '#475569' }}>暂无日志</div>
            ) : (
              run.logs.map((log, index) => (
                <div key={index} style={{ marginBottom: 4 }}>
                  <span style={{ color: '#475569' }}>{log.timestamp}</span>
                  {' '}
                  <span
                    style={{
                      color: LOG_LEVEL_COLORS[log.level],
                      fontWeight: 600,
                    }}
                  >
                    [{LOG_LEVEL_PREFIX[log.level]}]
                  </span>
                  {' '}
                  <span style={{ color: '#94A3B8' }}>[{log.nodeName}]</span>
                  {' '}
                  <span style={{ color: '#E2E8F0' }}>{log.message}</span>
                </div>
              ))
            )}
            <div ref={logsEndRef} />
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div
        style={{
          padding: '12px 16px',
          borderTop: '1px solid #E5E7EB',
          display: 'flex',
          gap: 8,
          flexShrink: 0,
        }}
      >
        <button
          style={{
            flex: 1,
            height: 36,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            background: '#FEF3C7',
            border: '1px solid #FDE68A',
            borderRadius: 6,
            cursor: 'pointer',
            color: '#92400E',
            fontSize: 13,
            fontWeight: 500,
          }}
          onClick={() => alert('暂停任务功能待后端对接')}
        >
          <Pause size={14} />
          暂停任务
        </button>
        <button
          style={{
            flex: 1,
            height: 36,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            background: '#FEE2E2',
            border: '1px solid #FECACA',
            borderRadius: 6,
            cursor: 'pointer',
            color: '#991B1B',
            fontSize: 13,
            fontWeight: 500,
          }}
          onClick={() => alert('取消任务功能待后端对接')}
        >
          <XCircle size={14} />
          取消任务
        </button>
      </div>
    </div>
  )
}
