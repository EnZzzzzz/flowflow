import { useNavigate } from 'react-router-dom'
import { useWorkflowStore } from '../store/workflowStore'
import type { Workflow } from '../types'
import { Clock, Plus } from 'lucide-react'

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-green-100 text-green-700',
  inactive: 'bg-gray-100 text-gray-500',
  running: 'bg-blue-100 text-blue-700',
}

function formatDate(isoString: string): string {
  const date = new Date(isoString)
  return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function WorkflowCard({ workflow, isSelected, onClick }: {
  workflow: Workflow
  isSelected: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-3 py-3 rounded-lg transition-all duration-150 cursor-pointer ${
        isSelected
          ? 'bg-blue-50 border border-blue-300 shadow-sm'
          : 'bg-white border border-transparent hover:bg-gray-50'
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <span className="font-medium text-sm text-gray-900 leading-tight line-clamp-1">
          {workflow.name}
        </span>
        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded shrink-0 ${STATUS_COLORS[workflow.status]}`}>
          {workflow.status === 'active' ? '活跃' : workflow.status === 'inactive' ? '停用' : '运行中'}
        </span>
      </div>
      <p className="text-xs text-gray-500 line-clamp-2 mb-2 leading-relaxed">
        {workflow.description || '暂无描述'}
      </p>
      <div className="flex items-center gap-1 text-[11px] text-gray-400">
        <Clock size={10} />
        <span>{formatDate(workflow.updatedAt)}</span>
      </div>
    </button>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
      <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="1.5">
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M3 9h18M9 21V9" />
        </svg>
      </div>
      <p className="text-sm font-medium text-gray-600 mb-1">暂无工作流</p>
      <p className="text-xs text-gray-400">点击右上角「+ 新建工作流」开始创建</p>
    </div>
  )
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const { workflows, selectedWorkflowId, setSelectedWorkflow, addWorkflow } = useWorkflowStore()

  const handleNewWorkflow = () => {
    const now = new Date().toISOString()
    const newWorkflow: Workflow = {
      id: crypto.randomUUID(),
      name: '未命名工作流',
      description: '',
      status: 'active',
      createdAt: now,
      updatedAt: now,
      nodes: [],
      edges: [],
    }
    addWorkflow(newWorkflow)
    navigate(`/editor/${newWorkflow.id}`)
  }

  return (
    <div className="flex h-[calc(100vh-var(--toolbar-height))]">
      {/* 左侧工作流列表 */}
      <aside
        className="w-[var(--sidebar-width)] shrink-0 bg-gray-50 border-r border-gray-200 flex flex-col overflow-hidden"
      >
        <div className="px-3 py-3 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-gray-700">我的工作流</h2>
            <p className="text-[11px] text-gray-400 mt-0.5">{workflows.length} 个工作流</p>
          </div>
          <button
            onClick={handleNewWorkflow}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-[#4F6FFF] text-white text-xs font-medium rounded-lg hover:bg-[#3d5ce5] transition-colors cursor-pointer"
          >
            <Plus size={14} />
            新建工作流
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2 py-2">
          {workflows.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="flex flex-col gap-1.5">
              {workflows.map((wf) => (
                <WorkflowCard
                  key={wf.id}
                  workflow={wf}
                  isSelected={selectedWorkflowId === wf.id}
                  onClick={() => setSelectedWorkflow(wf.id)}
                />
              ))}
            </div>
          )}
        </div>
      </aside>

      {/* 右侧主内容区 */}
      <main className="flex-1 bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth="1.5">
              <path d="M9 17H7A5 5 0 0 1 7 7h2" />
              <path d="M15 7h2a5 5 0 1 1 0 10h-2" />
              <line x1="8" y1="12" x2="16" y2="12" />
            </svg>
          </div>
          <p className="text-gray-500 font-medium">选择一个工作流</p>
          <p className="text-gray-400 text-sm mt-1">从左侧列表选择一个工作流查看详情</p>
        </div>
      </main>
    </div>
  )
}
