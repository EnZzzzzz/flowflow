import { useNavigate } from 'react-router-dom'
import { Boxes, Workflow, PlayCircle } from 'lucide-react'
import { useWorkflowStore } from '../store/workflowStore'

type ActivePage = 'nodes' | 'workflows' | 'queue'

interface Tab {
  id: ActivePage
  label: string
  icon: React.ComponentType<{ size?: number }>
  to: string
  showBadge?: boolean
}

const TABS: Tab[] = [
  { id: 'nodes',     label: '节点库', icon: Boxes,       to: '/nodes' },
  { id: 'workflows', label: '工作流', icon: Workflow,     to: '/dashboard' },
  { id: 'queue',     label: '队列',   icon: PlayCircle,   to: '/queue', showBadge: true },
]

interface Props {
  activePage: ActivePage
}

export default function LeftPanelTabBar({ activePage }: Props) {
  const navigate = useNavigate()
  const runningCount = useWorkflowStore((s) =>
    s.workflows.filter((w) => w.status === 'running').length
  )

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        padding: '4px',
        background: '#F3F4F6',
        borderRadius: 8,
        margin: '8px 10px',
        flexShrink: 0,
      }}
    >
      {TABS.map((tab) => {
        const isActive = tab.id === activePage
        const Icon = tab.icon
        return (
          <button
            key={tab.id}
            onClick={() => { if (!isActive) navigate(tab.to) }}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              padding: '5px 6px',
              fontSize: 12,
              fontWeight: isActive ? 500 : 400,
              color: isActive ? '#6366F1' : '#6B7280',
              background: isActive ? '#fff' : '#F9FAFB',
              border: 'none',
              borderBottom: isActive ? '2px solid #6366F1' : '2px solid transparent',
              borderRadius: 6,
              cursor: isActive ? 'default' : 'pointer',
              position: 'relative',
              transition: 'color 0.1s, background 0.1s',
              userSelect: 'none',
            }}
          >
            <Icon size={13} />
            <span>{tab.label}</span>
            {tab.showBadge && runningCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: -4,
                  right: -4,
                  width: 18,
                  height: 18,
                  borderRadius: '50%',
                  background: '#EF4444',
                  color: '#fff',
                  fontSize: 10,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  lineHeight: 1,
                }}
              >
                {runningCount}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
