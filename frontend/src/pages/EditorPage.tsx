// P0: 工作流编辑器页 (Editor)
// See design: docs/req0/design.pen → SKQlM
// Layout: Top toolbar (stub) + Left node panel + Center canvas + Right properties panel (stub)

import { ReactFlowProvider } from '@xyflow/react'
import NodeLibraryPanel from '../components/editor/NodeLibraryPanel'
import FlowCanvas from '../components/editor/FlowCanvas'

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
        {/* Top toolbar — stub (Feature 6) */}
        <div
          style={{
            height: 48,
            flexShrink: 0,
            borderBottom: '1px solid #e2e4ea',
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            padding: '0 16px',
            gap: 12,
          }}
        >
          <span style={{ fontWeight: 700, fontSize: 15, color: '#1a1a2e' }}>
            工作流编辑器
          </span>
          <span style={{ color: '#ccc' }}>|</span>
          <span style={{ fontSize: 12, color: '#aaa' }}>
            工具栏（保存 / 运行 / 撤销）待实现 — 功能 6
          </span>
        </div>

        {/* Main area: node panel + canvas + properties */}
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          {/* Left: node library panel (Feature 7) */}
          <NodeLibraryPanel />

          {/* Center: canvas (Feature 8 + 9) */}
          <FlowCanvas />

          {/* Right: properties panel — stub (Feature 10) */}
          <div
            style={{
              width: 280,
              flexShrink: 0,
              borderLeft: '1px solid #e2e4ea',
              background: '#fff',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#bbb',
              fontSize: 13,
              gap: 8,
            }}
          >
            <svg width="32" height="32" fill="none" viewBox="0 0 24 24">
              <rect x="3" y="3" width="18" height="18" rx="3" stroke="#ddd" strokeWidth="1.5" />
              <line x1="7" y1="8" x2="17" y2="8" stroke="#ddd" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="7" y1="12" x2="14" y2="12" stroke="#ddd" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="7" y1="16" x2="11" y2="16" stroke="#ddd" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span>选择节点或连线查看属性</span>
            <span style={{ fontSize: 11, color: '#ddd' }}>属性面板待实现 — 功能 10</span>
          </div>
        </div>
      </div>
    </ReactFlowProvider>
  )
}
