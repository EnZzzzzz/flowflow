import { useWorkflowStore } from '../store/workflowStore'
import LeftPanelTabBar from '../components/LeftPanelTabBar'
import PipelineCanvas from '../components/queue/PipelineCanvas'
import type { WorkflowRun } from '../types'
import { Clock, CheckCircle2, Circle, ChevronRight } from 'lucide-react'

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

function formatTime(iso?: string) {
  if (!iso) return '--:--:--'
  const d = new Date(iso)
  return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

interface QueueItemCardProps {
  run: WorkflowRun
  isSelected: boolean
  onClick: () => void
}

function QueueItemCard({ run, isSelected, onClick }: QueueItemCardProps) {
  const statusColor = STATUS_COLORS[run.status]
  const isRunning = run.status === 'running'

  return (
    <button
      onClick={onClick}
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '10px 12px',
        background: isSelected ? '#EEF2FF' : '#fff',
        border: `1px solid ${isSelected ? '#6366F1' : '#E5E7EB'}`,
        borderRadius: 8,
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'background 0.1s, border-color 0.1s',
      }}
    >
      {/* Status dot */}
      <div style={{ position: 'relative', flexShrink: 0 }}>
        {isRunning ? (
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: statusColor,
              animation: 'pulse 1.5s infinite',
            }}
          />
        ) : (
          <Circle size={10} color={statusColor} fill={statusColor} />
        )}
      </div>

      {/* Workflow name */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 13,
            fontWeight: 500,
            color: '#111827',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {run.workflowName}
        </div>
        {/* Status label row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
          <span
            style={{
              fontSize: 11,
              color: statusColor,
              fontWeight: 500,
            }}
          >
            {STATUS_LABELS[run.status]}
          </span>
          {isRunning && run.startedAt && (
            <>
              <span style={{ color: '#D1D5DB', fontSize: 10 }}>·</span>
              <Clock size={9} color="#9CA3AF" />
              <span style={{ fontSize: 10, color: '#9CA3AF' }}>{formatTime(run.startedAt)}</span>
            </>
          )}
        </div>
      </div>

      {/* Steps badge */}
      {isRunning && (
        <div
          style={{
            flexShrink: 0,
            padding: '2px 7px',
            borderRadius: 10,
            background: '#EFF6FF',
            color: '#3B82F6',
            fontSize: 11,
            fontWeight: 600,
          }}
        >
          {run.completedSteps}/{run.totalSteps}
        </div>
      )}

      <ChevronRight size={14} color="#9CA3AF" style={{ flexShrink: 0 }} />
    </button>
  )
}

export default function QueuePage() {
  const runs = useWorkflowStore((s) => s.runs)
  const selectedRunId = useWorkflowStore((s) => s.selectedRunId)
  const setSelectedRun = useWorkflowStore((s) => s.setSelectedRun)

  const runningRuns = runs.filter((r) => r.status === 'running')
  const pendingRuns = runs.filter((r) => r.status === 'pending')

  return (
    <div
      style={{
        display: 'flex',
        height: 'calc(100vh - var(--toolbar-height))',
        background: '#F9FAFB',
      }}
    >
      {/* Left panel: queue list */}
      <div
        style={{
          width: 280,
          flexShrink: 0,
          borderRight: '1px solid #E5E7EB',
          background: '#fff',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Tab bar */}
        <LeftPanelTabBar activePage="queue" />

        {/* Queue list content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 10px' }}>
          {/* Running section */}
          <div style={{ marginBottom: 16 }}>
            {/* Stats header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '6px 4px',
                marginBottom: 6,
              }}
            >
              <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>运行中</span>
              <span style={{ fontSize: 11, color: '#9CA3AF' }}>
                {runningRuns.length} 运行中，{pendingRuns.length} 等待
              </span>
            </div>

            {/* Running items */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {runningRuns.map((run) => (
                <QueueItemCard
                  key={run.id}
                  run={run}
                  isSelected={selectedRunId === run.id}
                  onClick={() => setSelectedRun(run.id === selectedRunId ? null : run.id)}
                />
              ))}
            </div>
          </div>

          {/* Pending section */}
          {pendingRuns.length > 0 && (
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 4px',
                  marginBottom: 6,
                }}
              >
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>
                  等待中 ({pendingRuns.length})
                </span>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  background: '#F9FAFB',
                  borderRadius: 8,
                  padding: 8,
                }}
              >
                {pendingRuns.map((run) => (
                  <QueueItemCard
                    key={run.id}
                    run={run}
                    isSelected={selectedRunId === run.id}
                    onClick={() => setSelectedRun(run.id === selectedRunId ? null : run.id)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Center pipeline view (F15) + right detail panel (F16 stub) */}
      {selectedRunId ? (
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          {/* Center: pipeline canvas */}
          <PipelineCanvas run={runs.find((r) => r.id === selectedRunId)!} />
          {/* Right: detail panel stub (F16) */}
          <div
            style={{
              width: 300,
              flexShrink: 0,
              borderLeft: '1px solid #E5E7EB',
              background: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#9CA3AF',
              fontSize: 13,
            }}
          >
            任务详情面板（F16）
          </div>
        </div>
      ) : (
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#9CA3AF',
            fontSize: 14,
            gap: 8,
          }}
        >
          <span>← 选择左侧运行记录查看详情</span>
        </div>
      )}
    </div>
  )
}
