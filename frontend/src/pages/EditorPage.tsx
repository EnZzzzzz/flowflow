// P0: 工作流编辑器页 (Editor)
// See design: docs/req0/design.pen → SKQlM
// Layout: Top toolbar (stub) + Left node panel + Center canvas + Right properties panel (stub)

import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { ReactFlowProvider } from '@xyflow/react'
import NodeLibraryPanel from '../components/editor/NodeLibraryPanel'
import FlowCanvas from '../components/editor/FlowCanvas'
import EditorToolbar from '../components/editor/EditorToolbar'
import PropsPanel from '../components/editor/PropsPanel'
import { useWorkflowStore } from '../store/workflowStore'

export default function EditorPage() {
  const { workflowId } = useParams<{ workflowId: string }>()
  const loadWorkflowById = useWorkflowStore((s) => s.loadWorkflowById)
  const activeWorkflow = useWorkflowStore((s) => s.activeWorkflow)

  // Load workflow from localStorage when workflowId is present
  useEffect(() => {
    if (workflowId && !activeWorkflow) {
      loadWorkflowById(workflowId)
    }
  }, [workflowId, activeWorkflow, loadWorkflowById])

  return (
    <ReactFlowProvider>
      <div
        style={{
          height: 'calc(100vh - var(--toolbar-height))',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          background: '#f8f9fc',
        }}
      >
        {/* Top toolbar (Feature 6) */}
        <EditorToolbar />

        {/* Main area: node panel + canvas + properties */}
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          {/* Left: node library panel (Feature 7) */}
          <NodeLibraryPanel />

          {/* Center: canvas (Feature 8 + 9) */}
          <FlowCanvas />

          {/* Right: properties panel (Feature 10) */}
          <PropsPanel />
        </div>
      </div>
    </ReactFlowProvider>
  )
}
