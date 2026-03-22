// P0: 工作流编辑器页 (Editor)
// See design: docs/req0/design.pen → SKQlM
// Layout: Top toolbar (stub) + Left node panel + Center canvas + Right properties panel (stub)

import { ReactFlowProvider } from '@xyflow/react'
import NodeLibraryPanel from '../components/editor/NodeLibraryPanel'
import FlowCanvas from '../components/editor/FlowCanvas'
import EditorToolbar from '../components/editor/EditorToolbar'
import PropsPanel from '../components/editor/PropsPanel'

export default function EditorPage() {
  return (
    <ReactFlowProvider>
      <div
        style={{
          height: '100vh',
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
