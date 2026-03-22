# 项目记忆

## 项目概览
FlowBuilder 前端 —— 基于 React + @xyflow/react 的工作流可视化编辑器，目前编辑器画布核心已可用。

## 已完成功能
- 2026-03-22：功能 16 — 运行详情与日志面板（RunDetailPanel：任务详情 header + X 关闭按钮，key-value 基本信息区（任务ID/开始时间/耗时/操作者/状态），执行步骤进度条 + 步骤列表（带图标/可点击），深色终端日志（#0F172A 背景，时间戳+级别+节点名+消息彩色区分），暂停/取消任务按钮（amber/red secondary 背景），auto-scroll logs）
- 2026-03-22：功能 15 — 节点执行管道视图（PipelineCanvas 组件：白色卡片+drop-shadow+顶部彩色 border，节点名称+状态 dot 列表，节点间彩色连线（绿=完成/蓝=运行中/灰=未开始），当前执行节点蓝色高亮边框，放大/缩小/重置控制，每个 run 对应独立 mock pipeline 数据（3-5 节点），QueuePage 选中 run 后显示 pipeline 视图）
- 2026-03-22：功能 14 — 运行队列左侧列表（QueuePage：左侧 280px 面板 + LeftPanelTabBar（队列激活），运行中分组（统计行 + 脉冲动画记录卡片）+ 等待中分组（灰色背景卡片列表），点击高亮选中，WorkflowRun 新增 totalSteps/completedSteps 字段，store 初始化 3 条 running + 2 条 pending mock 数据）
- 2026-03-22：功能 13 — 新建/编辑自定义节点表单 + IO 配置组件（NodeFormDialog：520px 弹窗，名称输入框，分类选择按钮，输入/输出端口配置区（灰色圆点+名称输入框+类型下拉框+×删除按钮），蓝色添加输入按钮，粉色添加输出按钮，保存后写入 store，编辑时加载已有数据）
- 2026-03-22：功能 12 — 节点管理页列表（NodeLibraryPage：左侧 280px 分类面板 + LeftPanelTabBar（nodes 激活），主区域搜索框+分类 chip 过滤，节点卡片网格（图标+名称+分类 badge+内置/自定义 badge+端口数量+编辑/删除按钮），高度 calc(100vh - var(--toolbar-height))）
- 2026-03-22：功能 5 — Dashboard 搜索框 + 过滤 chip（搜索框 40px + Search 图标实时过滤，三个 filter chip 最近使用/我的创建/团队共享，激活 #6366F1，无匹配「无匹配工作流」提示）
- 2026-03-22：功能 20 — 导入工作流按钮（DashboardPage 左侧底部 Upload 图标 + 灰色按钮，mock alert）
- 2026-03-22：功能 4 — 工作流详情面板（WorkflowDetailPanel：名称、状态标签、描述、创建时间、最后修改时间、标签、打开编辑器按钮）
- 2026-03-22：功能 3 — 新建工作流按钮（侧边栏头部蓝色按钮，crypto.randomUUID() 生成 ID，addWorkflow 写入 store，navigate 到 /editor/:id）
- 2026-03-22：功能 2 — Dashboard 左侧工作流列表面板（240px，左侧工作流卡片：名称+状态标签+描述摘要+更新时间，点击高亮）
- 2026-03-22：功能 6 — 编辑器顶部工具栏（48px，工作流名称可编辑，Ctrl+S 保存，撤销/重做 500ms debounce 历史栈，运行 mock）
- 2026-03-22：功能 7 — 左侧节点库面板（按类型分组，支持搜索，可拖拽节点到画布）
- 2026-03-22：功能 8 — 画布核心（ReactFlow，拖放节点，连线，缩放 10%-200%，平移）
- 2026-03-22：功能 9 — 自定义节点渲染（白色卡片，顶部颜色条，Handle 端口，选中蓝边框）
- 2026-03-22：功能 10 — 右侧属性面板（节点标签编辑、类型徽章、端口列表、配置 key-value 编辑器；连线 source/target 信息；空白空态）
- 2026-03-22：功能 11 — localStorage 持久化（`flowbuilder:workflows` 键，workflows 初始化即读取，saveActiveWorkflow 同时写 store 和 localStorage，EditorPage URL workflowId 自动恢复画布）
- 2026-03-22：功能 19 — 工作流卡片样式升级（Workflow 类型加 icon/iconColor，MOCK_WORKFLOWS 配置图标，WorkflowCard 图标圆角背景+Lucide图标+border+indigo选中高亮）
- 2026-03-22：功能 22 — 节点库卡片样式升级（NodeCard 全面重构：节点ID→Lucide图标映射，圆角背景，1px border，hover 分类色，分类标题加图标；背景 #F9FAFB）
- 2026-03-22：功能 23 — 属性面板删除节点按钮 + 宽度修正（PropsPanel 宽度 280→300px，节点视图底部红色删除按钮，onNodesChange({type:'remove',id}) + setSelectedNode(null)，连线视图无删除按钮）
- 2026-03-22：功能 18/21 — 左侧 Tab 栏（LeftPanelTabBar 共用组件，Dashboard 工作流激活 + 编辑器节点库激活，队列 badge）
- 2026-03-22：功能 17 — 主色调统一（全局 #4F6FFF → #6366F1 Indigo，hover → #4F46E5，8 个文件）
- 2026-03-22：功能 1 — 全局导航栏（NavBar 组件，固定顶部 48px，三个 Tab（工作流→/dashboard、任务→/nodes、运行→/queue），当前路由高亮，用户头像）

## 技术栈 & 架构

### 技术选型
- React 18 + TypeScript + Vite
- @xyflow/react v12（原 reactflow，注意 API 与旧版不同）
- Zustand（全局状态管理，单 store：`useWorkflowStore`）
- React Router v6（路由）
- Tailwind CSS v4（通过 vite plugin 接入，`@import "tailwindcss"` in index.css）

### 目录结构
```
frontend/src/
├── components/
│   ├── NavBar.tsx              # 全局顶部导航栏（固定，48px，三个 Tab，当前路由高亮）
│   ├── LeftPanelTabBar.tsx     # 左侧面板 Tab 栏（nodes/workflows/queue，队列 badge，共用组件）
│   ├── NodeFormDialog.tsx    # 新建/编辑节点弹窗（名称+分类+IO端口配置）
│   ├── queue/
│   │   ├── PipelineCanvas.tsx  # F15：节点执行管道视图（白色卡片+彩色连线+缩放控制）
│   │   └── RunDetailPanel.tsx   # F16：运行详情与日志面板（任务详情+执行步骤+日志终端+暂停/取消按钮）
│   └── editor/
│       ├── CustomNode.tsx      # React Flow 自定义节点（白色卡片样式）
│       ├── EditorToolbar.tsx   # 编辑器顶部工具栏（保存/运行/撤销/重做/名称编辑）
│       ├── FlowCanvas.tsx      # 画布核心（ReactFlow + 拖放 + 连线 + 选择监听）
│       ├── NodeLibraryPanel.tsx # 左侧节点库面板（200px，可拖拽节点）
│       └── PropsPanel.tsx       # 右侧属性面板（节点/连线属性编辑）
├── pages/
│   ├── EditorPage.tsx          # 编辑器页（ReactFlowProvider + 布局）
│   ├── DashboardPage.tsx       # stub
│   ├── QueuePage.tsx           # 运行队列页（F14+F15 左侧列表+管道视图）
│   └── NodeLibraryPage.tsx     # stub
├── store/
│   └── workflowStore.ts        # 全局 Zustand store
├── types/
│   └── index.ts                # 全局类型定义
└── index.css                   # 全局样式 + CSS 变量
```

### CSS 变量（index.css）
```
--brand-blue: #6366F1  /* 主色（Indigo），hover 为 #4F46E5 */
--sidebar-width: 240px
--node-panel-width: 280px
--props-panel-width: 300px
--toolbar-height: 48px
```

### 节点类型颜色约定
- input（输入）: `#6366F1`（Indigo，主色）
- transform（转换）: `#8B5CF6`（紫）
- output（输出）: `#10B981`（绿）
- control（控制）: `#F59E0B`（橙）
- custom（自定义）: `#6B7280`（灰）

### 核心模块

**workflowStore.ts**
- 8 个内置节点类型 mock 数据（webhook, http-request, json-parser, data-filter, text-template, condition, send-email, log）
- `canvasNodes` / `canvasEdges`：当前编辑器画布状态
- `onNodesChange` / `onEdgesChange`：用 `applyNodeChanges` / `applyEdgeChanges` 更新
- `onConnect`：用 `addEdge` 添加连线
- `addCanvasNode`：拖入新节点
- `selectedNodeId` / `selectedEdgeId`：当前选中的节点/连线 ID
- `setSelectedNode` / `setSelectedEdge`：设置选中（互斥）
- `updateNodeLabel`：更新节点名称（实时回写 store）
- `updateNodeConfig`：更新节点配置（Record<string, unknown>，实时回写 store）
- `addNodeType(node)`：添加自定义节点类型到 nodeTypes 数组
- `updateNodeType(id, updates)`：更新指定 ID 的节点类型
- `deleteNodeType(id)`：从 nodeTypes 数组删除指定节点（仅自定义节点）
- localStorage 持久化：`loadFromStorage()` / `saveToStorage()`（键名 `flowbuilder:workflows`）
- `loadWorkflowById(id)`：从 workflows 数组查找，加载 nodes/edges 到 canvas
- `saveActiveWorkflow(nodes, edges)`：将 canvasNodes/canvasEdges 写回 activeWorkflow，并更新 workflows 数组和 localStorage
- `workflows` 在 store 初始化时即从 localStorage 读取（整个应用共享）

**FlowCanvas.tsx**
- 使用 `useReactFlow()` 的 `screenToFlowPosition` 做拖入定位
- `onDrop` 读取 `dataTransfer.getData('application/reactflow')` 获取节点类型 ID
- `NODE_TYPES = { custom: CustomNode }`（必须定义在组件外，否则每次渲染都重新注册）

**CustomNode.tsx**
- `NodeProps` 的 `data` 字段在 @xyflow/react v12 是 `Record<string, unknown>`，用 cast 访问字段
- Handle 的 `top` 用百分比均匀分布多端口：`((i+1)/(total+1)) * 100%`

## 关键技术决策

**为什么 canvas 状态存在 Zustand 而不是 ReactFlow 的 useNodesState？**
> 工具栏（保存）、属性面板需要跨组件读写 canvas 状态，Zustand 让任意组件可以直接访问，避免 props drilling。代价是手动调用 `applyNodeChanges` / `applyEdgeChanges`。

**ReactFlowProvider 放在 EditorPage 而不是 App**
> 只有编辑器页需要 ReactFlow context（`useReactFlow()` hook），放在 EditorPage 避免污染其他页面。

## 已知坑点 & 注意事项
- NavBar 固定定位（position: fixed）与 EditorPage 100vh 布局冲突：EditorPage 用 `height: calc(100vh - var(--toolbar-height))`，非编辑器页面 App.tsx 用 `pt-[var(--toolbar-height)]` wrapper 避免内容被 NavBar 遮挡
- `useReactFlow()` 必须在 `ReactFlowProvider` 内部调用，不要在 EditorPage 层调用，因为 Provider 就在 EditorPage 里
- @xyflow/react v12 的 `NodeProps` 泛型限制：data 必须 extend `Record<string, unknown>`，自定义类型直接传会 TS 报错，需要用 `data as CustomNodeData` cast
- `nodeTypes` 对象（传给 ReactFlow 的）必须定义在组件外部为常量，否则每次渲染重建会导致节点闪烁重新渲染
- `@xyflow/react/dist/style.css` 必须在 FlowCanvas 里 import，否则 Handle 和边框样式缺失
- canvasNodes/canvasEdges 赋值给 `activeWorkflow.nodes/edges` 时需要 `as WorkflowNode[]/WorkflowEdge[]` cast（因为 WorkflowNode.data 要求特定字段，而 ReactFlow Node.data 是 Record<string, unknown>）
- `loadWorkflowById` 中 `found.nodes as Node[]` cast 是安全的，因为创建节点时写入了正确的字段
- NodeLibraryPanel 使用 inline styles（style={{}}），不使用 Tailwind，添加样式时保持一致
- LucideIcon 类型需用 `ForwardRefExoticComponent<LucideProps & RefAttributes<SVGSVGElement>>`，不能用 `React.ComponentType`（后者缺少 Ref 约束，TS 报错）
- `workflow.icon` 是 `string | undefined`，ICON_MAP 查找需用 `workflow.icon && ICON_MAP[workflow.icon]` 双重判断，避免 undefined key 错误
- git root 是 `/Users/en/Documents/proj/workflow`（比 `frontend/` 高一层）；`git add` 从 git root 运行时路径需含 `frontend/` 前缀（如 `git add frontend/src/pages/DashboardPage.tsx`）；`npx vite build` 须在 `frontend/` 目录内运行
- App.tsx JSX 中注意 `<div>` 配对关闭，遗漏会导致 JSX parse error
- **tsconfig.app.json 中 `verbatimModuleSyntax: true` 要求所有 TS 类型导入必须使用 `import type`，不能用普通 import，否则 Rolldown 报错 "X is not exported"**
- 非编辑器页面的根 div 高度不能用 `100%`（父容器无固定高度）；必须用 `height: calc(100vh - var(--toolbar-height))`（与 DashboardPage 一致）

## 外部依赖 & 配置
- 无外部 API，当前全部为 mock 数据 + localStorage 持久化（功能 11 已完成）
- 开发服务器：`http://localhost:5173`

## 待研究 / 技术债
- toast 提示目前内联在 EditorToolbar 中，后续可抽取为全局 Toast 组件
