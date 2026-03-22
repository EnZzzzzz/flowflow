import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWorkflowStore } from '../store/workflowStore'
import type { Workflow } from '../types'
import { Clock, Plus, FileText, ArrowRight, GitBranch, Database, Layers, Mail, Upload, Search, type LucideProps } from 'lucide-react'
import type { ForwardRefExoticComponent, RefAttributes } from 'react'
import LeftPanelTabBar from '../components/LeftPanelTabBar'

type LucideIcon = ForwardRefExoticComponent<LucideProps & RefAttributes<SVGSVGElement>>

const ICON_MAP: Record<string, LucideIcon> = {
  'git-branch': GitBranch,
  'database': Database,
  'layers': Layers,
  'mail': Mail,
  'file-text': FileText,
}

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
  const IconComponent = (workflow.icon && ICON_MAP[workflow.icon]) ? ICON_MAP[workflow.icon] : FileText
  const iconColor = workflow.iconColor ?? '#9CA3AF'

  return (
    <button
      onClick={onClick}
      style={{
        border: isSelected ? '1px solid #6366F1' : '1px solid #E5E7EB',
        backgroundColor: isSelected ? 'rgba(99,102,241,0.06)' : '#fff',
      }}
      className="w-full text-left rounded-lg transition-all duration-150 cursor-pointer hover:border-[#6366F1] hover:bg-[rgba(99,102,241,0.03)] p-3"
    >
      <div className="flex items-start gap-2.5">
        <div
          className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: `${iconColor}18` }}
        >
          <IconComponent size={18} style={{ color: iconColor }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="font-medium text-sm text-gray-900 leading-tight line-clamp-1 flex-1">
              {workflow.name}
            </span>
            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded shrink-0 ${STATUS_COLORS[workflow.status]}`}>
              {workflow.status === 'active' ? '活跃' : workflow.status === 'inactive' ? '停用' : '运行中'}
            </span>
          </div>
          <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-1.5">
            {workflow.description || '暂无描述'}
          </p>
          <div className="flex items-center gap-1 text-[11px] text-gray-400">
            <Clock size={10} />
            <span>{formatDate(workflow.updatedAt)}</span>
          </div>
        </div>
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

const STATUS_LABELS: Record<string, string> = {
  active: '活跃',
  inactive: '停用',
  running: '运行中',
}

function WorkflowDetailPanel({ workflow, onOpenEditor }: {
  workflow: Workflow
  onOpenEditor: (id: string) => void
}) {
  return (
    <div className="w-full max-w-sm mx-auto px-8 py-10">
      <div className="flex items-start gap-3 mb-6">
        <div className="w-10 h-10 rounded-lg bg-[#6366F1]/10 flex items-center justify-center shrink-0">
          <FileText size={20} className="text-[#6366F1]" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-lg font-semibold text-gray-900 truncate">{workflow.name}</h2>
            <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full shrink-0 ${STATUS_COLORS[workflow.status]}`}>
              {STATUS_LABELS[workflow.status]}
            </span>
          </div>
          <p className="text-xs text-gray-400">ID: {workflow.id}</p>
        </div>
      </div>

      <div className="space-y-4 mb-8">
        <div>
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5">描述</p>
          <p className="text-sm text-gray-700 leading-relaxed">
            {workflow.description || '暂无描述'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5">创建时间</p>
            <p className="text-sm text-gray-700">{formatDate(workflow.createdAt)}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5">最后修改</p>
            <p className="text-sm text-gray-700">{formatDate(workflow.updatedAt)}</p>
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5">标签</p>
          <div className="flex flex-wrap gap-1.5">
            {workflow.tags && workflow.tags.length > 0 ? (
              workflow.tags.map((tag) => (
                <span key={tag} className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
                  {tag}
                </span>
              ))
            ) : (
              <span className="text-xs text-gray-400">无标签</span>
            )}
          </div>
        </div>
      </div>

      <button
        onClick={() => onOpenEditor(workflow.id)}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[#6366F1] text-white text-sm font-medium rounded-lg hover:bg-[#4F46E5] transition-colors cursor-pointer"
      >
        打开编辑器
        <ArrowRight size={16} />
      </button>
    </div>
  )
}

const FILTER_CHIPS = [
  { key: 'recent', label: '最近使用' },
  { key: 'mine', label: '我的创建' },
  { key: 'team', label: '团队共享' },
] as const

type FilterKey = typeof FILTER_CHIPS[number]['key']

export default function DashboardPage() {
  const navigate = useNavigate()
  const { workflows, selectedWorkflowId, setSelectedWorkflow, addWorkflow } = useWorkflowStore()
  const [searchText, setSearchText] = useState('')
  const [activeFilter, setActiveFilter] = useState<FilterKey>('recent')

  const filteredWorkflows = workflows.filter((wf) =>
    wf.name.toLowerCase().includes(searchText.toLowerCase())
  )

  const selectedWorkflow = workflows.find((w) => w.id === selectedWorkflowId) ?? null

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

  const handleOpenEditor = (id: string) => {
    navigate(`/editor/${id}`)
  }

  const handleImportWorkflow = () => {
    alert('导入功能待后端对接')
  }

  return (
    <div className="flex h-[calc(100vh-var(--toolbar-height))]">
      {/* 左侧工作流列表 */}
      <aside
        className="w-[var(--sidebar-width)] shrink-0 bg-gray-50 border-r border-gray-200 flex flex-col overflow-hidden"
      >
        <LeftPanelTabBar activePage="workflows" />

        <div className="px-3 py-2 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-gray-700">我的工作流</h2>
            <p className="text-[11px] text-gray-400 mt-0.5">{filteredWorkflows.length} 个工作流</p>
          </div>
          <button
            onClick={handleNewWorkflow}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-[#6366F1] text-white text-xs font-medium rounded-lg hover:bg-[#4F46E5] transition-colors cursor-pointer"
          >
            <Plus size={14} />
            新建工作流
          </button>
        </div>

        {/* 搜索框 */}
        <div className="px-3 pt-2 pb-1">
          <div className="relative">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              type="text"
              placeholder="搜索工作流..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full h-[40px] pl-8 pr-3 text-sm bg-white border border-gray-200 rounded-lg text-gray-700 placeholder-gray-400 outline-none focus:border-[#6366F1] transition-colors"
            />
          </div>
        </div>

        {/* 过滤 chip */}
        <div className="px-3 pb-2 flex gap-1.5">
          {FILTER_CHIPS.map((chip) => {
            const isActive = activeFilter === chip.key
            return (
              <button
                key={chip.key}
                onClick={() => setActiveFilter(chip.key)}
                className="flex-1 text-xs font-medium py-1 rounded-md transition-colors cursor-pointer"
                style={{
                  backgroundColor: isActive ? '#6366F1' : '#F3F4F6',
                  color: isActive ? '#fff' : '#6B7280',
                }}
              >
                {chip.label}
              </button>
            )
          })}
        </div>

        <div className="flex-1 overflow-y-auto px-2 py-2">
          {workflows.length === 0 ? (
            <EmptyState />
          ) : filteredWorkflows.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-gray-400">无匹配工作流</p>
            </div>
          ) : (
            <div className="flex flex-col gap-1.5">
              {filteredWorkflows.map((wf) => (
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

        <button
          onClick={handleImportWorkflow}
          className="flex items-center justify-center gap-2 w-full px-3 py-2.5 border-t border-gray-200 bg-[#F3F4F6] hover:bg-gray-200 transition-colors cursor-pointer shrink-0"
        >
          <Upload size={18} color="#9CA3AF" />
          <span style={{ color: '#6B7280', fontSize: '13px' }}>导入工作流</span>
        </button>
      </aside>

      {/* 右侧主内容区 */}
      <main className="flex-1 bg-white flex items-center justify-center">
        {selectedWorkflow ? (
          <WorkflowDetailPanel workflow={selectedWorkflow} onOpenEditor={handleOpenEditor} />
        ) : (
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
        )}
      </main>
    </div>
  )
}
