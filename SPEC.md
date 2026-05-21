# LimitPages — 主页导航应用

## 1. Concept & Vision

一个极简高性能的浏览器起始页，聚焦于快速访问与个性化管理。灵感来自 Infinity 新标签页 Pro，但更轻量、更快、更可定制。整体气质：深邃沉稳的暗色美学、克制的玻璃拟态、微妙的动效反馈——像一个经过精心校色的终端，而非一个花哨的插件。

---

## 2. Design Language

### 2.1 Aesthetic Direction

**暗色玻璃拟态（Dark Glassmorphism）**：深色背景 + 毛玻璃面板 + 细线分隔 + 微妙光晕。参考 macOS Sequoia 系统面板、Vercel Dashboard、以及 Linear 的暗色模式。

### 2.2 Color Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `--bg-base` | `#09090b` | 页面最底层背景 |
| `--bg-surface` | `#18181b` | 面板/卡片背景 |
| `--bg-elevated` | `#27272a` | 悬浮/高亮背景 |
| `--bg-glass` | `rgba(24,24,27,0.7)` | 毛玻璃层 (backdrop-blur) |
| `--border` | `rgba(255,255,255,0.08)` | 细线边框 |
| `--border-strong` | `rgba(255,255,255,0.15)` | 强调边框 |
| `--text-primary` | `#fafafa` | 主文本 |
| `--text-secondary` | `#a1a1aa` | 次要文本 |
| `--text-muted` | `#52525b` | 占位符/禁用 |
| `--accent` | `#6366f1` | 主强调色 (Indigo-500) |
| `--accent-glow` | `rgba(99,102,241,0.25)` | 强调色光晕 |
| `--danger` | `#ef4444` | 危险操作 |
| `--success` | `#22c55e` | 成功状态 |

### 2.3 Typography

- **Display / Logo**: `Space Grotesk`, 700, 用于品牌标题
- **UI / Body**: `Inter`, 400/500, 用于界面文字
- **Mono**: `JetBrains Mono`, 用于 URL 展示

### 2.4 Spatial System

- 页面边距：`12px` (可配置为 `0.75rem`)
- 面板内边距：`16px`
- 组件间距节奏：`8px` / `12px` / `16px` / `24px`
- 圆角：`sm=6px / md=10px / lg=16px / xl=20px`

### 2.5 Motion Philosophy

所有动效服务于反馈感，而非装饰：

| 场景 | 效果 | 时长 |
|------|------|------|
| 面板展开/收起 | translateX + opacity, ease-out | 250ms |
| 卡片/列表项悬浮 | scale 1→1.02, shadow 提升 | 150ms |
| 搜索框聚焦 | border-color 过渡 + glow | 200ms |
| 弹窗出现 | scale 0.95→1 + opacity, spring | 200ms |
| 目录展开/折叠 | height 动画, ease-in-out | 200ms |
| 右键菜单出现 | scale 0.95→1 + opacity | 120ms |
| Toast 通知 | slide-up + fade | 300ms |

### 2.6 Visual Assets

- **图标库**: Lucide React (via shadcn/ui)，stroke-width=1.5，统一 16px/18px/20px 尺寸
- **网站图标**: 使用 Google Favicon API (`https://www.google.com/s2/favicons?domain=<domain>&sz=64`) 作为默认获取方式
- **装饰**: 无多余装饰，仅用 CSS 渐变微光和 `backdrop-blur` 表达层次

---

## 3. Layout & Structure

### 3.1 整体布局

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                     Search Bar                        │  │
│  │           [🔍 输入搜索内容...  ▼ 引擎选择器]            │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                             │
│                                                             │
│                        (空状态/欢迎区)                       │
│                                                             │
│                                                    ┌──────┐ │
│                                                    │  📂  │ │
│                                                    │ 侧边 │ │
│                                                    │ 面板 │ │
│                                                    └──────┘ │
└─────────────────────────────────────────────────────────────┘
  ↑ 四周留有 12px 间距
```

- **搜索栏**: 居中偏上，视口宽度 <= 64px 时显示
- **右侧面板**: 固定在右侧，默认收起为图标条，展开宽度 320px，可拖拽调整
- **四周间距**: 固定 `12px` 包围整个内容区

### 3.2 右侧面板结构

```
┌─────────────────────────┐
│  📂 收藏夹        [−] │  ← 标题栏 + 收起按钮
├─────────────────────────┤
│  [+ 添加根目录]        │  ← 底部固定操作区
├─────────────────────────┤
│  ▼ 开发工具            │
│    ├  🔗 GitHub       │
│    ├  🔗 Vercel       │
│    ▼ 前端框架          │
│      ├  🔗 React      │
│      └  🔗 Vue       │
└─────────────────────────┘
```

- 面板内点击空白区域 → 添加根目录
- 目录可多级嵌套（建议最大 5 级）
- 面板可折叠为仅图标条（宽度 48px）

---

## 4. Features & Interactions

### 4.1 搜索框

**外观**:
- 居中显示，最大宽度 640px，圆角 `xl`
- 左侧搜索图标，右侧引擎下拉选择器
- 聚焦时边框变为 `--accent`，外围出现 `box-shadow: 0 0 0 3px var(--accent-glow)`

**行为**:
- 回车 → 使用当前选定引擎搜索
- `Tab` / 点击切换引擎 → 引擎切换但保持输入内容
- 引擎列表从数据库读取，支持增删（默认引擎不可删）
- 键盘快捷键: `Ctrl+K` / `Cmd+K` 聚焦搜索框

**搜索引擎（默认，不可删除）**:

| 名称 | URL 模板 | 图标 |
|------|----------|------|
| Google | `https://www.google.com/search?q={q}` | SVG |
| Bing | `https://www.bing.com/search?q={q}` | SVG |
| 百度 | `https://www.baidu.com/s?wd={q}` | SVG |
| DuckDuckGo | `https://duckduckgo.com/?q={q}` | SVG |

**自定义引擎**:
- 用户可添加新引擎：名称、URL 模板（含 `{q}` 占位符）、图标颜色
- 自定义引擎可编辑、删除

### 4.2 收藏网站面板

**展开/收起**:
- 面板顶部有收起/展开切换按钮
- 收起时仅显示一个带图标的可点击按钮条（宽度 48px）
- 展开动画: 250ms ease-out，从右侧滑入

**目录树**:
- 使用递规渲染，支持多级展开/折叠
- 每项左侧有展开指示器（▶ / ▼），无子项则为居中圆点
- 当前展开状态持久化到数据库

**右键菜单**:
- 空白区域右键 → 添加根目录（弹窗输入目录名）
- 目录项右键 → 添加子目录 / 添加网址 / 重命名 / 删除（目录含所有子项）
- 网址项右键 → 编辑 / 删除

**添加/编辑弹窗**:
- 添加目录: 单个 Input，目录名，必填，限 50 字符
- 添加网址: 名称 (必填) + URL (必填，需合法 URL) + 图标 URL (可选，默认用 favicon API)
- 编辑网址: 同添加，但预填现有值
- 删除确认: 单独确认弹窗，显示将要删除的内容摘要

**点击行为**:
- 点击网址 → 新窗口打开 URL
- 点击目录 → 展开/折叠

**拖拽排序** (V2 可选):
- 目录和网址支持拖拽调整顺序

### 4.3 数据持久化

- 所有数据存储在服务器端数据库
- 客户端通过 REST API 访问
- 无需登录，数据关联到同一实例（单用户场景）

### 4.4 AI 对话窗口 (预留)

- 入口: 搜索框右侧或设置页面中的浮动按钮
- 界面: 聊天气泡风格，消息流式输出
- 数据流: 客户端 → API 路由 → LLM API → 流式返回
- 设置项: API Key (加密存储)、模型选择、基础 URL

---

## 5. Component Inventory

### 5.1 `SearchBar`

- 状态: default / focused / typing
- 包含: SearchInput + EngineSelector (下拉)
- focused: accent border + glow shadow

### 5.2 `EngineSelector`

- 触发器: 当前引擎图标 + 名称 + chevron
- 下拉面板: 引擎列表，每项含图标 + 名称
- 选中项有 accent 背景

### 5.3 `BookmarkPanel`

- 状态: expanded / collapsed
- 包含: PanelHeader + DirectoryTree + AddRootButton

### 5.4 `DirectoryTree`

- 递规组件: `TreeNode` = directory (展开指示器 + 名称 + 子树) | url (图标 + 名称)
- 右键触发 ContextMenu

### 5.5 `ContextMenu`

- 出现在鼠标位置，避开视口边缘
- 点击外部或 ESC 关闭
- 支持键盘导航 (↑↓ Enter)

### 5.6 `AddBookmarkModal`

- 类型: directory | url
- 表单验证: 实时反馈
- 提交: POST /api/bookmarks

### 5.7 `EditBookmarkModal`

- 类型: directory | url
- 预填数据
- 提交: PUT /api/bookmarks/[id]

### 5.8 `DeleteConfirmModal`

- 显示删除目标信息
- 提交: DELETE /api/bookmarks/[id]

### 5.9 `EmptyState`

- 搜索结果空状态 / 面板内无收藏时

### 5.10 `Toast`

- 右上角通知，持续 3s
- 类型: success / error / info

---

## 6. Technical Approach

### 6.1 Stack

| 层级 | 技术选型 |
|------|----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Database | SQLite + Prisma ORM |
| Icons | Lucide React |
| Animation | Framer Motion |
| Deployment | Vercel (serverless) |

> 数据库说明: SQLite 文件通过 Prisma 部署到 Vercel (使用 `@prisma/adapter-better-sqlite3` + Vercel KV/Blob，或直接使用 Turso SQLite 网络版)。初期先用本地 SQLite 测试，API Route 部署后改为 Turso。

### 6.2 Data Model

```prisma
model SearchEngine {
  id        String   @id @default(cuid())
  name      String
  url       String            // 包含 {q} 占位符
  icon      String?           // SVG字符串或emoji
  color     String?           // 图标背景色
  isDefault Boolean @default(false)
  order     Int      @default(0)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Bookmark {
  id          String    @id @default(cuid())
  type        String    // "directory" | "url"
  name        String
  url         String?
  iconUrl     String?
  order       Int       @default(0)
  isExpanded  Boolean   @default(false)
  parentId    String?
  parent      Bookmark? @relation("BookmarkTree", fields: [parentId], references: [id], onDelete: Cascade)
  children    Bookmark[] @relation("BookmarkTree")
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}
```

### 6.3 API Design

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/engines` | 获取所有搜索引擎 |
| POST | `/api/engines` | 添加自定义引擎 |
| PUT | `/api/engines/[id]` | 更新引擎 |
| DELETE | `/api/engines/[id]` | 删除引擎 |
| GET | `/api/bookmarks` | 获取所有收藏（树形结构） |
| POST | `/api/bookmarks` | 创建目录或网址 |
| PUT | `/api/bookmarks/[id]` | 更新目录或网址 |
| DELETE | `/api/bookmarks/[id]` | 删除（级联） |
| PATCH | `/api/bookmarks/[id]/expand` | 切换展开状态 |
| PATCH | `/api/bookmarks/reorder` | 批量更新顺序 |

### 6.4 Project Structure

```
src/
├── app/
│   ├── layout.tsx              # 根布局 (字体、全局样式)
│   ├── page.tsx               # 主页
│   ├── globals.css            # 全局样式 + CSS 变量
│   └── api/
│       ├── engines/
│       │   ├── route.ts
│       │   └── [id]/route.ts
│       └── bookmarks/
│           ├── route.ts
│           ├── [id]/
│           │   ├── route.ts
│           │   └── expand/route.ts
│           └── reorder/route.ts
├── components/
│   ├── ui/                     # shadcn/ui 组件
│   ├── SearchBar/
│   ├── EngineSelector/
│   ├── BookmarkPanel/
│   ├── DirectoryTree/
│   ├── ContextMenu/
│   ├── Modals/
│   │   ├── AddBookmarkModal.tsx
│   │   ├── EditBookmarkModal.tsx
│   │   └── DeleteConfirmModal.tsx
│   └── Toast/
├── lib/
│   ├── db.ts                   # Prisma client
│   ├── seed.ts                 # 初始化数据
│   └── utils.ts                # 工具函数
└── types/
    └── index.ts
```
