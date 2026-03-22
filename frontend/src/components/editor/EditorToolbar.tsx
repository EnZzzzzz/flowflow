import { useState, useEffect, useCallback, useRef } from 'react'
import { useWorkflowStore } from '../../store/workflowStore'

// Simple toast notification
function Toast({ message, visible }: { message: string; visible: boolean }) {
  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        left: '50%',
        transform: 'translateX(-50%)',
        background: '#1a1a2e',
        color: '#fff',
        padding: '8px 20px',
        borderRadius: 6,
        fontSize: 13,
        fontWeight: 500,
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.2s',
        pointerEvents: 'none',
        zIndex: 9999,
      }}
    >
      {message}
    </div>
  )
}

export default function EditorToolbar() {
  const {
    activeWorkflow,
    setActiveWorkflow,
    canvasNodes,
    canvasEdges,
    saveActiveWorkflow,
  } = useWorkflowStore()

  const [workflowName, setWorkflowName] = useState(activeWorkflow?.name ?? '未命名工作流')
  const [editingName, setEditingName] = useState(false)
  const [nameInput, setNameInput] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const [toastKey, setToastKey] = useState(0)

  // Undo/redo history stack
  const historyRef = useRef<{ nodes: typeof canvasNodes; edges: typeof canvasEdges }[]>([])
  const historyIndexRef = useRef(-1)
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)

  // Sync name from activeWorkflow
  useEffect(() => {
    if (activeWorkflow) {
      setWorkflowName(activeWorkflow.name)
    }
  }, [activeWorkflow])

  // Save current state to history
  const pushHistory = useCallback(() => {
    const snapshot = {
      nodes: JSON.parse(JSON.stringify(canvasNodes)),
      edges: JSON.parse(JSON.stringify(canvasEdges)),
    }
    // Truncate forward history when new action is taken
    historyRef.current = historyRef.current.slice(0, historyIndexRef.current + 1)
    historyRef.current.push(snapshot)
    historyIndexRef.current = historyRef.current.length - 1
    setCanUndo(historyIndexRef.current > 0)
    setCanRedo(false)
  }, [canvasNodes, canvasEdges])

  // Initialize history with current state
  useEffect(() => {
    if (historyRef.current.length === 0) {
      pushHistory()
    }
  }, [pushHistory])

  const showToast = (msg: string) => {
    setToast(msg)
    setToastKey((k) => k + 1)
    setTimeout(() => setToast(null), 2000)
  }

  // Save: update activeWorkflow name + canvas nodes/edges + toast
  const handleSave = useCallback(() => {
    if (!activeWorkflow) return
    setActiveWorkflow({
      ...activeWorkflow,
      name: workflowName,
      updatedAt: new Date().toISOString(),
    })
    saveActiveWorkflow(canvasNodes, canvasEdges)
    showToast('已保存')
  }, [activeWorkflow, workflowName, setActiveWorkflow, canvasNodes, canvasEdges, saveActiveWorkflow])

  // Ctrl+S shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        handleSave()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleSave])

  // Watch canvas changes to push to history (debounced)
  const lastNodesJson = useRef('')
  const lastEdgesJson = useRef('')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const nodesJson = JSON.stringify(canvasNodes)
    const edgesJson = JSON.stringify(canvasEdges)
    if (nodesJson === lastNodesJson.current && edgesJson === lastEdgesJson.current) return
    lastNodesJson.current = nodesJson
    lastEdgesJson.current = edgesJson

    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      pushHistory()
    }, 500)
  }, [canvasNodes, canvasEdges, pushHistory])

  // Undo
  const handleUndo = () => {
    if (historyIndexRef.current <= 0) return
    historyIndexRef.current -= 1
    const snapshot = historyRef.current[historyIndexRef.current]
    useWorkflowStore.setState({ canvasNodes: snapshot.nodes, canvasEdges: snapshot.edges })
    setCanUndo(historyIndexRef.current > 0)
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1)
  }

  // Redo
  const handleRedo = () => {
    if (historyIndexRef.current >= historyRef.current.length - 1) return
    historyIndexRef.current += 1
    const snapshot = historyRef.current[historyIndexRef.current]
    useWorkflowStore.setState({ canvasNodes: snapshot.nodes, canvasEdges: snapshot.edges })
    setCanUndo(historyIndexRef.current > 0)
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1)
  }

  // Run (mock)
  const handleRun = () => {
    if (!activeWorkflow) return
    setActiveWorkflow({ ...activeWorkflow, status: 'running' })
    showToast('运行中…')
  }

  // Inline name edit
  const startEditingName = () => {
    setNameInput(workflowName)
    setEditingName(true)
  }

  const commitNameEdit = () => {
    const trimmed = nameInput.trim()
    if (trimmed) setWorkflowName(trimmed)
    setEditingName(false)
  }

  const handleNameKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') commitNameEdit()
    if (e.key === 'Escape') setEditingName(false)
  }

  return (
    <>
      <div
        style={{
          height: 48,
          flexShrink: 0,
          borderBottom: '1px solid #e2e4ea',
          background: '#fff',
          display: 'flex',
          alignItems: 'center',
          padding: '0 16px',
          gap: 8,
        }}
      >
        {/* Workflow name */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1, minWidth: 0 }}>
          {editingName ? (
            <input
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onBlur={commitNameEdit}
              onKeyDown={handleNameKeyDown}
              autoFocus
              style={{
                border: '1px solid #6366F1',
                borderRadius: 4,
                padding: '2px 8px',
                fontSize: 14,
                fontWeight: 600,
                color: '#1a1a2e',
                outline: 'none',
                width: 200,
              }}
            />
          ) : (
            <button
              onClick={startEditingName}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: 14,
                fontWeight: 600,
                color: '#1a1a2e',
                padding: '2px 6px',
                borderRadius: 4,
              }}
              title="点击修改名称"
            >
              {workflowName}
            </button>
          )}
        </div>

        {/* Undo */}
        <ToolButton onClick={handleUndo} disabled={!canUndo} title="撤销 (Ctrl+Z)">
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
            <path d="M9 14L4 9l5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </ToolButton>

        {/* Redo */}
        <ToolButton onClick={handleRedo} disabled={!canRedo} title="重做 (Ctrl+Y)">
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
            <path d="M15 14l5-5-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </ToolButton>

        <div style={{ width: 1, height: 20, background: '#e2e4ea' }} />

        {/* Save */}
        <ToolButton onClick={handleSave} variant="secondary" title="保存 (Ctrl+S)">
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="17,21 17,13 7,13 7,21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="7,3 7,8 15,8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          保存
        </ToolButton>

        {/* Run */}
        <ToolButton onClick={handleRun} variant="primary" disabled={!activeWorkflow} title="运行工作流">
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24">
            <polygon points="5,3 19,12 5,21" fill="currentColor" />
          </svg>
          运行
        </ToolButton>
      </div>

      <Toast key={toastKey} message={toast ?? ''} visible={!!toast} />
    </>
  )
}

interface ToolButtonProps {
  children: React.ReactNode
  onClick: () => void
  disabled?: boolean
  variant?: 'default' | 'primary' | 'secondary'
  title?: string
}

function ToolButton({ children, onClick, disabled, variant = 'default', title }: ToolButtonProps) {
  const baseStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 5,
    padding: '5px 10px',
    borderRadius: 6,
    border: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontSize: 13,
    fontWeight: 500,
    transition: 'all 0.15s',
    opacity: disabled ? 0.4 : 1,
  }

  const variants: Record<NonNullable<ToolButtonProps['variant']>, React.CSSProperties> = {
    default: {
      background: 'transparent',
      color: '#4b5563',
    },
    secondary: {
      background: '#f3f4f6',
      color: '#374151',
    },
    primary: {
      background: '#6366F1',
      color: '#fff',
    },
  }

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      style={{ ...baseStyle, ...variants[variant] }}
      onMouseEnter={(e) => {
        if (!disabled && variant === 'primary') e.currentTarget.style.background = '#4F46E5'
        if (!disabled && variant === 'secondary') e.currentTarget.style.background = '#e5e7eb'
        if (!disabled && variant === 'default') e.currentTarget.style.background = '#f3f4f6'
      }}
      onMouseLeave={(e) => {
        if (!disabled && variant === 'primary') e.currentTarget.style.background = '#6366F1'
        if (!disabled && variant === 'secondary') e.currentTarget.style.background = '#f3f4f6'
        if (!disabled && variant === 'default') e.currentTarget.style.background = 'transparent'
      }}
    >
      {children}
    </button>
  )
}
