import { useCallback, useRef } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  useReactFlow,
} from '@xyflow/react'
import type { Node } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { useWorkflowStore } from '../../store/workflowStore'
import CustomNode from './CustomNode'

const NODE_TYPES = { custom: CustomNode }

let idCounter = 1
function genNodeId() {
  return `node_${Date.now()}_${idCounter++}`
}

export default function FlowCanvas() {
  const canvasNodes = useWorkflowStore((s) => s.canvasNodes)
  const canvasEdges = useWorkflowStore((s) => s.canvasEdges)
  const onNodesChange = useWorkflowStore((s) => s.onNodesChange)
  const onEdgesChange = useWorkflowStore((s) => s.onEdgesChange)
  const onConnect = useWorkflowStore((s) => s.onConnect)
  const addCanvasNode = useWorkflowStore((s) => s.addCanvasNode)
  const storeNodeTypes = useWorkflowStore((s) => s.nodeTypes)

  const wrapperRef = useRef<HTMLDivElement>(null)
  const { screenToFlowPosition } = useReactFlow()

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }, [])

  const onNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
    useWorkflowStore.getState().setSelectedNode(node.id)
  }, [])

  const onEdgeClick = useCallback((_event: React.MouseEvent, edge: Edge) => {
    useWorkflowStore.getState().setSelectedEdge(edge.id)
  }, [])

  const onPaneClick = useCallback(() => {
    useWorkflowStore.getState().setSelectedNode(null)
    useWorkflowStore.getState().setSelectedEdge(null)
  }, [])

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      const nodeTypeId = e.dataTransfer.getData('application/reactflow')
      if (!nodeTypeId) return

      const nodeDef = storeNodeTypes.find((n) => n.id === nodeTypeId)
      if (!nodeDef) return

      const position = screenToFlowPosition({ x: e.clientX, y: e.clientY })

      const newNode: Node = {
        id: genNodeId(),
        type: 'custom',
        position,
        data: {
          label: nodeDef.name,
          nodeTypeId: nodeDef.id,
          category: nodeDef.category,
          inputs: nodeDef.inputs,
          outputs: nodeDef.outputs,
          config: {},
        },
      }

      addCanvasNode(newNode)
    },
    [storeNodeTypes, screenToFlowPosition, addCanvasNode]
  )

  return (
    <div ref={wrapperRef} style={{ flex: 1, height: '100%' }}>
      <ReactFlow
        nodes={canvasNodes}
        edges={canvasEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onEdgeClick={onEdgeClick}
        onPaneClick={onPaneClick}
        onDragOver={onDragOver}
        onDrop={onDrop}
        nodeTypes={NODE_TYPES}
        fitView
        minZoom={0.1}
        maxZoom={2}
        deleteKeyCode="Delete"
        style={{ background: '#f8f9fc' }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1.2}
          color="#dde0ea"
        />
        <Controls
          style={{
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            borderRadius: 8,
          }}
        />
        <MiniMap
          nodeStrokeWidth={3}
          style={{
            borderRadius: 8,
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}
        />
      </ReactFlow>
    </div>
  )
}
