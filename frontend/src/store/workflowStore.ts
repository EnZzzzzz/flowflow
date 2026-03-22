import { create } from 'zustand'
import type { Workflow, NodeTypeDefinition, WorkflowRun } from '../types'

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

  // Node library
  nodeTypes: NodeTypeDefinition[]
  addNodeType: (nodeType: NodeTypeDefinition) => void
  deleteNodeType: (id: string) => void

  // Queue
  runs: WorkflowRun[]
  selectedRunId: string | null
  setSelectedRun: (id: string | null) => void
}

export const useWorkflowStore = create<WorkflowStore>((set) => ({
  workflows: [],
  selectedWorkflowId: null,
  setSelectedWorkflow: (id) => set({ selectedWorkflowId: id }),
  addWorkflow: (workflow) =>
    set((state) => ({ workflows: [...state.workflows, workflow] })),
  deleteWorkflow: (id) =>
    set((state) => ({ workflows: state.workflows.filter((w) => w.id !== id) })),

  activeWorkflow: null,
  setActiveWorkflow: (workflow) => set({ activeWorkflow: workflow }),

  nodeTypes: [],
  addNodeType: (nodeType) =>
    set((state) => ({ nodeTypes: [...state.nodeTypes, nodeType] })),
  deleteNodeType: (id) =>
    set((state) => ({ nodeTypes: state.nodeTypes.filter((n) => n.id !== id) })),

  runs: [],
  selectedRunId: null,
  setSelectedRun: (id) => set({ selectedRunId: id }),
}))
