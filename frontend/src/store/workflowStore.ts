import { create } from 'zustand'
import { applyNodeChanges, applyEdgeChanges, addEdge } from '@xyflow/react'
import type { Node, Edge, NodeChange, EdgeChange, Connection } from '@xyflow/react'
import type { Workflow, NodeTypeDefinition, WorkflowRun, WorkflowNode, WorkflowEdge } from '../types'

const STORAGE_KEY = 'flowbuilder:workflows'

const MOCK_WORKFLOWS: Workflow[] = [
  {
    id: 'wf-1',
    name: '用户注册流程',
    description: '新用户注册后自动发送欢迎邮件并创建初始工作区',
    status: 'active',
    tags: ['用户', '自动化'],
    icon: 'git-branch',
    iconColor: '#6366F1',
    createdAt: '2026-03-20T10:00:00Z',
    updatedAt: '2026-03-22T09:30:00Z',
    nodes: [],
    edges: [],
  },
  {
    id: 'wf-2',
    name: '数据同步管道',
    description: '定时从外部 API 拉取数据并同步至数据库，支持增量更新',
    status: 'inactive',
    tags: ['数据', '定时任务'],
    icon: 'database',
    iconColor: '#3B82F6',
    createdAt: '2026-03-18T14:20:00Z',
    updatedAt: '2026-03-21T16:45:00Z',
    nodes: [],
    edges: [],
  },
  {
    id: 'wf-3',
    name: '订单处理流',
    description: '接收订单事件，进行库存检查和支付验证，触发发货通知',
    status: 'running',
    tags: ['电商', '实时'],
    icon: 'layers',
    iconColor: '#10B981',
    createdAt: '2026-03-15T08:00:00Z',
    updatedAt: '2026-03-22T11:20:00Z',
    nodes: [],
    edges: [],
  },
]

function loadFromStorage(): Workflow[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      return JSON.parse(raw) as Workflow[]
    }
    // Seed with mock data if empty
    saveToStorage(MOCK_WORKFLOWS)
    return MOCK_WORKFLOWS
  } catch {
    return MOCK_WORKFLOWS
  }
}

function saveToStorage(workflows: Workflow[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(workflows))
}

const BUILTIN_NODE_TYPES: NodeTypeDefinition[] = [
  {
    id: 'webhook', name: 'Webhook 触发', category: 'input',
    inputs: [], outputs: [{ id: 'out', name: '载荷', type: 'object' }],
    isBuiltin: true, color: '#6366F1',
  },
  {
    id: 'http-request', name: 'HTTP 请求', category: 'input',
    inputs: [], outputs: [{ id: 'out', name: '响应', type: 'object' }],
    isBuiltin: true, color: '#6366F1',
  },
  {
    id: 'json-parser', name: 'JSON 解析', category: 'transform',
    inputs: [{ id: 'in', name: '输入', type: 'string' }],
    outputs: [{ id: 'out', name: '对象', type: 'object' }],
    isBuiltin: true, color: '#8B5CF6',
  },
  {
    id: 'data-filter', name: '数据过滤', category: 'transform',
    inputs: [{ id: 'in', name: '输入', type: 'object' }],
    outputs: [{ id: 'out', name: '结果', type: 'object' }],
    isBuiltin: true, color: '#8B5CF6',
  },
  {
    id: 'text-template', name: '文本模板', category: 'transform',
    inputs: [{ id: 'in', name: '变量', type: 'object' }],
    outputs: [{ id: 'out', name: '文本', type: 'string' }],
    isBuiltin: true, color: '#8B5CF6',
  },
  {
    id: 'condition', name: '条件分支', category: 'control',
    inputs: [{ id: 'in', name: '输入', type: 'object' }],
    outputs: [{ id: 'true', name: '是', type: 'object' }, { id: 'false', name: '否', type: 'object' }],
    isBuiltin: true, color: '#F59E0B',
  },
  {
    id: 'send-email', name: '发送邮件', category: 'output',
    inputs: [{ id: 'in', name: '内容', type: 'object' }],
    outputs: [],
    isBuiltin: true, color: '#10B981',
  },
  {
    id: 'log', name: '日志输出', category: 'output',
    inputs: [{ id: 'in', name: '消息', type: 'string' }],
    outputs: [],
    isBuiltin: true, color: '#10B981',
  },
]

interface WorkflowStore {
  // Dashboard
  workflows: Workflow[]
  selectedWorkflowId: string | null
  setSelectedWorkflow: (id: string | null) => void
  addWorkflow: (workflow: Workflow) => void
  deleteWorkflow: (id: string) => void

  // Editor
  activeWorkflow: Workflow | null
  setActiveWorkflow: (workflow: Workflow | null) => void
  loadWorkflowById: (id: string) => void
  saveActiveWorkflow: (nodes: Node[], edges: Edge[]) => void

  // Canvas state
  canvasNodes: Node[]
  canvasEdges: Edge[]
  onNodesChange: (changes: NodeChange[]) => void
  onEdgesChange: (changes: EdgeChange[]) => void
  onConnect: (connection: Connection) => void
  addCanvasNode: (node: Node) => void
  updateNodeLabel: (nodeId: string, label: string) => void
  updateNodeConfig: (nodeId: string, config: Record<string, unknown>) => void

  // Selection
  selectedNodeId: string | null
  selectedEdgeId: string | null
  setSelectedNode: (id: string | null) => void
  setSelectedEdge: (id: string | null) => void

  // Node library
  nodeTypes: NodeTypeDefinition[]
  addNodeType: (nodeType: NodeTypeDefinition) => void
  updateNodeType: (id: string, updates: Partial<NodeTypeDefinition>) => void
  deleteNodeType: (id: string) => void

  // Queue
  runs: WorkflowRun[]
  selectedRunId: string | null
  setSelectedRun: (id: string | null) => void
}

export const useWorkflowStore = create<WorkflowStore>((set, get) => ({
  workflows: loadFromStorage(),
  selectedWorkflowId: null,
  setSelectedWorkflow: (id) => set({ selectedWorkflowId: id }),
  addWorkflow: (workflow) => {
    const updated = [...get().workflows, workflow]
    saveToStorage(updated)
    set({ workflows: updated })
  },
  deleteWorkflow: (id) => {
    const updated = get().workflows.filter((w) => w.id !== id)
    saveToStorage(updated)
    set({ workflows: updated })
  },

  activeWorkflow: null,
  setActiveWorkflow: (workflow) => set({ activeWorkflow: workflow }),
  loadWorkflowById: (id) => {
    const found = get().workflows.find((w) => w.id === id)
    if (found) {
      set({
        activeWorkflow: found,
        canvasNodes: (found.nodes || []) as Node[],
        canvasEdges: (found.edges || []) as Edge[],
      })
    }
  },
  saveActiveWorkflow: (nodes, edges) => {
    const { activeWorkflow, workflows } = get()
    if (!activeWorkflow) return
    const updatedWorkflow: Workflow = {
      ...activeWorkflow,
      nodes: nodes as WorkflowNode[],
      edges: edges as WorkflowEdge[],
      updatedAt: new Date().toISOString(),
    }
    const updatedWorkflows = workflows.map((w) =>
      w.id === updatedWorkflow.id ? updatedWorkflow : w
    )
    saveToStorage(updatedWorkflows)
    set({ workflows: updatedWorkflows, activeWorkflow: updatedWorkflow })
  },

  canvasNodes: [],
  canvasEdges: [],
  onNodesChange: (changes) =>
    set((state) => ({ canvasNodes: applyNodeChanges(changes, state.canvasNodes) })),
  onEdgesChange: (changes) =>
    set((state) => ({ canvasEdges: applyEdgeChanges(changes, state.canvasEdges) })),
  onConnect: (connection) =>
    set((state) => ({ canvasEdges: addEdge(connection, state.canvasEdges) })),
  addCanvasNode: (node) =>
    set((state) => ({ canvasNodes: [...state.canvasNodes, node] })),
  updateNodeLabel: (nodeId, label) =>
    set((state) => ({
      canvasNodes: state.canvasNodes.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, label } } : n
      ),
    })),
  updateNodeConfig: (nodeId, config) =>
    set((state) => ({
      canvasNodes: state.canvasNodes.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, config } } : n
      ),
    })),

  selectedNodeId: null,
  selectedEdgeId: null,
  setSelectedNode: (id) => set({ selectedNodeId: id, selectedEdgeId: null }),
  setSelectedEdge: (id) => set({ selectedEdgeId: id, selectedNodeId: null }),

  nodeTypes: BUILTIN_NODE_TYPES,
  addNodeType: (nodeType) =>
    set((state) => ({ nodeTypes: [...state.nodeTypes, nodeType] })),
  updateNodeType: (id, updates) =>
    set((state) => ({
      nodeTypes: state.nodeTypes.map((n) =>
        n.id === id ? { ...n, ...updates } : n
      ),
    })),
  deleteNodeType: (id) =>
    set((state) => ({ nodeTypes: state.nodeTypes.filter((n) => n.id !== id) })),

  runs: [
    {
      id: 'run-1',
      workflowId: 'wf-3',
      workflowName: '订单处理流',
      status: 'running',
      startedAt: '2026-03-22T10:30:00Z',
      currentNodeId: 'node-2',
      totalSteps: 4,
      completedSteps: 2,
      logs: [
        { nodeId: 'node-1', nodeName: '接收订单事件', timestamp: '10:30:05', level: 'info', message: '订单事件已接收，订单号：ORD-20260322-001' },
        { nodeId: 'node-1', nodeName: '接收订单事件', timestamp: '10:30:06', level: 'info', message: '开始执行节点逻辑' },
        { nodeId: 'node-1', nodeName: '接收订单事件', timestamp: '10:30:08', level: 'info', message: '节点执行完成，输出：{ orderId, amount, customer }' },
        { nodeId: 'node-2', nodeName: '库存检查', timestamp: '10:30:09', level: 'info', message: '开始执行节点逻辑' },
        { nodeId: 'node-2', nodeName: '库存检查', timestamp: '10:30:10', level: 'warn', message: '商品 A 库存不足，当前库存：5' },
        { nodeId: 'node-2', nodeName: '库存检查', timestamp: '10:30:11', level: 'info', message: '节点执行完成' },
        { nodeId: 'node-3', nodeName: '支付验证', timestamp: '10:30:12', level: 'info', message: '开始执行节点逻辑' },
      ],
    },
    {
      id: 'run-2',
      workflowId: 'wf-1',
      workflowName: '用户注册流程',
      status: 'running',
      startedAt: '2026-03-22T11:00:00Z',
      currentNodeId: 'node-1',
      totalSteps: 3,
      completedSteps: 1,
      logs: [
        { nodeId: 'node-1', nodeName: '用户注册', timestamp: '11:00:01', level: 'info', message: '接收注册请求：user@example.com' },
        { nodeId: 'node-1', nodeName: '用户注册', timestamp: '11:00:02', level: 'info', message: '写入用户表完成，uid: 88421' },
        { nodeId: 'node-1', nodeName: '用户注册', timestamp: '11:00:03', level: 'info', message: '发送欢迎邮件至 user@example.com' },
      ],
    },
    {
      id: 'run-3',
      workflowId: 'wf-2',
      workflowName: '数据同步管道',
      status: 'running',
      startedAt: '2026-03-22T11:15:00Z',
      currentNodeId: 'node-3',
      totalSteps: 5,
      completedSteps: 3,
      logs: [],
    },
    {
      id: 'run-4',
      workflowId: 'wf-1',
      workflowName: '用户注册流程',
      status: 'pending',
      startedAt: '2026-03-22T11:20:00Z',
      totalSteps: 3,
      completedSteps: 0,
      logs: [],
    },
    {
      id: 'run-5',
      workflowId: 'wf-2',
      workflowName: '数据同步管道',
      status: 'pending',
      startedAt: '2026-03-22T11:25:00Z',
      totalSteps: 5,
      completedSteps: 0,
      logs: [],
    },
  ],
  selectedRunId: null,
  setSelectedRun: (id) => set({ selectedRunId: id }),
}))
