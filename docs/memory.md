# 项目记忆

## 项目概览
FlowBuilder 前端 — 基于 React + @xyflow/react 的工作流可视化编辑器，前后端分离，前端全部 23 个功能已完成。

## 技术栈 & 架构
- React 18 + TypeScript + Vite + @xyflow/react v12 + Zustand + Tailwind CSS v4
- 开发服务器：`http://localhost:5173`
- localStorage 持久化（键名 `flowbuilder:workflows`）

### 目录结构
```
frontend/src/
├── components/
│   ├── NavBar.tsx              # 全局顶部导航栏
│   ├── LeftPanelTabBar.tsx     # 左侧面板 Tab 栏（共用）
│   ├── NodeFormDialog.tsx      # 新建/编辑节点弹窗
│   ├── queue/
│   │   ├── PipelineCanvas.tsx  # 运行管道视图
│   │   └── RunDetailPanel.tsx  # 运行详情与日志面板
│   └── editor/
│       ├── CustomNode.tsx      # 自定义节点
│       ├── EditorToolbar.tsx   # 编辑器工具栏
│       ├── FlowCanvas.tsx      # 画布核心
│       ├── NodeLibraryPanel.tsx # 左侧节点库面板
│       └── PropsPanel.tsx      # 右侧属性面板
├── pages/
│   ├── EditorPage.tsx
│   ├── DashboardPage.tsx
│   ├── QueuePage.tsx
│   └── NodeLibraryPage.tsx
├── store/workflowStore.ts       # 全局 Zustand store
├── types/index.ts               # 全局类型定义
└── index.css                    # 全局样式 + CSS 变量
```

### CSS 变量
```css
--brand-blue: #6366F1
--sidebar-width: 240px
--node-panel-width: 280px
--props-panel-width: 300px
--toolbar-height: 48px
```

### 节点类型颜色约定
- input: #6366F1, transform: #8B5CF6, output: #10B981, control: #F59E0B, custom: #6B7280

## 核心模块

**workflowStore.ts**
- `canvasNodes` / `canvasEdges`：编辑器画布状态（用 applyNodeChanges/applyEdgeChanges 更新）
- `onConnect`：用 addEdge 添加连线
- `selectedNodeId` / `selectedEdgeId`：当前选中
- `updateNodeLabel` / `updateNodeConfig`：实时回写 store
- `nodeTypes`：内置 8 种 + 自定义节点类型数组
- `addNodeType` / `updateNodeType` / `deleteNodeType`：自定义节点 CRUD
- `workflows`：工作流数组，初始化从 localStorage 读取
- `loadWorkflowById(id)`：加载工作流到画布
- `saveActiveWorkflow(nodes, edges)`：保存画布到工作流并持久化

**FlowCanvas.tsx**
- `NODE_TYPES = { custom: CustomNode }` 必须定义在组件外
- `useReactFlow().screenToFlowPosition` 做拖入定位
- `onDrop` 读取 `dataTransfer.getData('application/reactflow')` 获取节点类型 ID

**CustomNode.tsx**
- Handle top 端口用百分比分布：`((i+1)/(total+1)) * 100%`

## 关键技术决策
- canvas 状态存 Zustand 而非 ReactFlow useNodesState，避免 props drilling
- ReactFlowProvider 放在 EditorPage 而非 App（只有编辑器需要 useReactFlow）
- `verbatimModuleSyntax: true` 要求所有 TS 类型导入必须用 `import type`

## 已知坑点
- NavBar 固定定位与 EditorPage 100vh 冲突：EditorPage 用 `calc(100vh - var(--toolbar-height))`，非编辑器页 App.tsx 用 `pt-[var(--toolbar-height)]`
- `nodeTypes` 对象必须定义在组件外部，否则节点闪烁重渲染
- `@xyflow/react/dist/style.css` 必须在 FlowCanvas 里 import
- `workflow.icon` 查找需 `workflow.icon && ICON_MAP[workflow.icon]` 双重判断
- git root 在 `/Users/en/Documents/proj/workflow`，CWD 在 `frontend/`；git add 路径取决于 CWD
- `npx vite build` 须在 `frontend/` 目录内运行
- edit 工具 old_string 需要足够长的上下文确保唯一匹配
- 非编辑器页面根 div 高度不能用 `100%`，须用 `calc(100vh - var(--toolbar-height))`

## 外部依赖
- 无外部 API，全部 mock + localStorage
