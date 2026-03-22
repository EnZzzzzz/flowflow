// Workflow types
export interface Workflow {
  id: string
  name: string
  description?: string
  status: 'active' | 'inactive' | 'running'
  tags?: string[]
  icon?: string
  iconColor?: string
  createdAt: string
  updatedAt: string
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
}

// Node types
export interface NodePort {
  id: string
  name: string
  type: 'string' | 'number' | 'boolean' | 'object' | 'array'
}

export interface NodeTypeDefinition {
  id: string
  name: string
  category: 'input' | 'transform' | 'output' | 'control' | 'custom'
  description?: string
  inputs: NodePort[]
  outputs: NodePort[]
  isBuiltin: boolean
  color?: string
}

export interface WorkflowNode {
  id: string
  type: string
  position: { x: number; y: number }
  data: {
    label: string
    nodeTypeId: string
    config: Record<string, unknown>
  }
}

export interface WorkflowEdge {
  id: string
  source: string
  sourceHandle?: string
  target: string
  targetHandle?: string
}

// Run/Queue types
export interface WorkflowRun {
  id: string
  workflowId: string
  workflowName: string
  status: 'pending' | 'running' | 'success' | 'failed'
  startedAt?: string
  finishedAt?: string
  currentNodeId?: string
  totalSteps: number
  completedSteps: number
  logs: RunLog[]
}

export interface RunLog {
  nodeId: string
  nodeName: string
  timestamp: string
  level: 'info' | 'warn' | 'error'
  message: string
}
