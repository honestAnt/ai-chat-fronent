# AI Chat 前端

移动端 AI 聊天应用，支持多会话管理、智能体切换、@智能体选择。

## 技术栈

- **框架：** React 18 + Vite
- **语言：** TypeScript
- **样式：** UnoCSS (原子化 CSS)
- **状态管理：** Zustand
- **路由：** React Router

## 功能特性

- 多会话管理（创建、切换、删除）
- 智能体列表与在线状态
- 文字对话
- **@智能体选择** - 输入框输入 `@` 触发智能体选择
- 消息时间戳与 Token 统计
- 深色专业主题
- 移动端优先布局

## 项目结构

```
src/
├── features/
│   ├── chat/              # 聊天模块
│   │   ├── components/    # ChatArea, ChatInput, MessageBubble, SessionHeader, AgentMentionPicker
│   │   └── stores/        # chatStore (会话、消息状态)
│   ├── agents/            # 智能体模块
│   │   ├── components/    # Sidebar, AgentList, AgentItem
│   │   └── stores/        # agentStore (智能体状态)
│   └── common/            # 共享组件 (EmptyState)
├── api/                   # API 层
│   ├── client.ts          # Fetch 封装
│   ├── chat.ts            # 聊天相关 API
│   └── agents.ts          # 智能体相关 API
├── stores/
│   └── uiStore.ts         # UI 状态 (侧边栏、选择器开关)
├── types/
│   └── index.ts           # TypeScript 类型定义
├── App.tsx
├── main.tsx
└── index.css
```

## API 接口

后端地址：`http://localhost:8080`

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/abioclaw/v1/chat/sessions` | 创建会话 |
| GET | `/abioclaw/v1/chat/sessions` | 查询会话列表 |
| GET | `/abioclaw/v1/chat/sessions/{sessionId}` | 获取单个会话 |
| DELETE | `/abioclaw/v1/chat/sessions/{sessionId}` | 删除会话 |
| GET | `/abioclaw/v1/chat/sessions/{sessionId}/messages` | 消息列表 |
| GET | `/abioclaw/v1/chat/sessions/{sessionId}/messages/recent` | 最近消息 |
| POST | `/abioclaw/v1/chat/sessions/{sessionId}/chat` | AI 对话 |
| GET | `/abioclaw/v1/agents` | 获取智能体列表 |

通用 Header：`X-Tenant-Id: 1`

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

访问 `http://localhost:5173`

### 构建生产版本

```bash
npm run build
```

产物输出到 `dist/` 目录

## 使用说明

1. **选择智能体** - 点击侧边栏中的智能体
2. **新建对话** - 选择智能体后，点击「新建对话」
3. **发送消息** - 在输入框输入内容，点击发送或按 Enter
4. **@智能体** - 输入 `@` 触发智能体选择，选择后可删除
5. **删除会话** - 点击顶部的删除按钮

## 配置

如需修改后端地址，编辑 `vite.config.ts`：

```ts
proxy: {
  '/abioclaw': {
    target: 'http://localhost:8080',  // 修改为你的后端地址
    changeOrigin: true,
  },
},
```
