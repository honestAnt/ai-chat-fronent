# AI Chat 应用实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个移动端AI聊天应用，支持多会话管理、智能体切换、@智能体选择

**Architecture:** React + Vite + TypeScript + UnoCSS + Zustand，移动端优先布局，侧边栏+聊天区域

**Tech Stack:** React 18, Vite, TypeScript, UnoCSS, Zustand, React Router

---

## 文件结构

```
src/
├── features/
│   ├── chat/
│   │   ├── components/
│   │   │   ├── ChatArea.tsx       # 聊天主区域
│   │   │   ├── MessageBubble.tsx  # 消息气泡
│   │   │   ├── ChatInput.tsx      # 输入框组件
│   │   │   ├── SessionHeader.tsx  # 会话顶部栏
│   │   │   └── AgentMentionPicker.tsx  # @智能体选择
│   │   └── stores/
│   │       └── chatStore.ts       # 聊天状态
│   ├── agents/
│   │   ├── components/
│   │   │   ├── Sidebar.tsx        # 侧边栏容器
│   │   │   ├── AgentList.tsx      # 智能体列表
│   │   │   └── AgentItem.tsx      # 智能体单项
│   │   └── stores/
│   │       └── agentStore.ts      # 智能体状态
│   └── common/
│       └── EmptyState.tsx         # 空状态组件
├── api/
│   ├── client.ts                  # API客户端
│   ├── chat.ts                    # 聊天相关API
│   └── agents.ts                  # 智能体相关API
├── stores/
│   └── uiStore.ts                 # UI状态
├── types/
│   └── index.ts                   # 类型定义
├── App.tsx
├── main.tsx
└── index.css
```

---

## 任务列表

### Task 1: 项目初始化

**Files:**
- Create: `package.json`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `uno.config.ts`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/index.css`

- [ ] **Step 1: 创建 package.json**

```json
{
  "name": "ai-chat-frontend",
  "private": true,
  "version": "0.0.1",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "zustand": "^4.4.7"
  },
  "devDependencies": {
    "@types/react": "^18.2.43",
    "@types/react-dom": "^18.2.17",
    "@vitejs/plugin-react": "^4.2.1",
    "typescript": "^5.2.2",
    "unocss": "^0.58.0",
    "vite": "^5.0.8"
  }
}
```

- [ ] **Step 2: 创建 vite.config.ts**

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import UnoCSS from 'unocss/vite'

export default defineConfig({
  plugins: [
    react(),
    UnoCSS(),
  ],
  server: {
    port: 5173,
    proxy: {
      '/abioclaw': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
```

- [ ] **Step 3: 创建 tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

- [ ] **Step 4: 创建 tsconfig.node.json**

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 5: 创建 uno.config.ts**

```ts
import { defineConfig, presetUno, presetIcons } from 'unocss'

export default defineConfig({
  presets: [
    presetUno(),
    presetIcons(),
  ],
  theme: {
    colors: {
      dark: {
        bg: '#1a1a1a',
        surface: '#242424',
        border: '#333333',
        text: '#ffffff',
        textSecondary: '#999999',
      },
    },
  },
})
```

- [ ] **Step 6: 创建 index.html**

```html
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <title>AI Chat</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 7: 创建 src/main.tsx**

```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

- [ ] **Step 8: 创建 src/index.css**

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #root {
  height: 100%;
  width: 100%;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: #1a1a1a;
  color: #ffffff;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

::-webkit-scrollbar {
  width: 4px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: #333;
  border-radius: 2px;
}
```

- [ ] **Step 9: 创建 src/App.tsx**

```tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import ChatLayout from './features/chat/components/ChatLayout'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ChatLayout />} />
        <Route path="/chat/:sessionId" element={<ChatLayout />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
```

- [ ] **Step 10: 初始化项目并验证**

Run: `cd /Users/admin/Documents/code/mage/ai-chat-fronent && npm install && npm run dev`
Expected: Vite dev server starts on port 5173

---

### Task 2: 类型定义

**Files:**
- Create: `src/types/index.ts`

- [ ] **Step 1: 创建类型定义**

```ts
// 智能体类型
export interface Agent {
  id: number
  name: string
  description?: string
  avatar?: string
  status?: 'online' | 'offline'
}

// 会话类型
export interface ChatSession {
  id: number
  agentId: number
  contextStrategy?: string
  createdAt?: string
  updatedAt?: string
}

// 消息类型
export interface ChatMessage {
  id: number
  sessionId: number
  role: 'user' | 'assistant'
  content: string
  createdAt?: string
  totalTokens?: number
}

// API请求/响应类型
export interface CreateSessionRequest {
  agentId: number
}

export interface CreateSessionResponse {
  id: number
  agentId: number
  contextStrategy: string
}

export interface ChatRequest {
  content: string
  stream?: boolean
}

export interface ChatResponse {
  content: string
  role: 'assistant'
  totalTokens: number
}

export interface PagedResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  page: number
  pageSize: number
}

// 状态类型
export interface ChatState {
  sessions: ChatSession[]
  currentSession: ChatSession | null
  messages: ChatMessage[]
  isLoading: boolean
  isSending: boolean
}

export interface AgentState {
  agents: Agent[]
  selectedAgent: Agent | null
  isLoading: boolean
}

export interface UIState {
  sidebarOpen: boolean
  mentionPickerOpen: boolean
}
```

---

### Task 3: API 层

**Files:**
- Create: `src/api/client.ts`
- Create: `src/api/chat.ts`
- Create: `src/api/agents.ts`

- [ ] **Step 1: 创建 API 客户端**

```ts
const BASE_URL = '/abioclaw/v1'

const headers = {
  'Content-Type': 'application/json',
  'X-Tenant-Id': '1',
}

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'GET',
    headers,
  })
  if (!res.ok) throw new Error(`API Error: ${res.status}`)
  return res.json()
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`API Error: ${res.status}`)
  return res.json()
}

export async function apiDelete<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'DELETE',
    headers,
  })
  if (!res.ok) throw new Error(`API Error: ${res.status}`)
  return res.json()
}
```

- [ ] **Step 2: 创建 chat API**

```ts
import { apiGet, apiPost, apiDelete } from './client'
import type {
  CreateSessionRequest,
  CreateSessionResponse,
  ChatSession,
  ChatMessage,
  ChatRequest,
  ChatResponse,
  PagedResponse,
} from '../types'

export async function createSession(data: CreateSessionRequest): Promise<CreateSessionResponse> {
  return apiPost('/chat/sessions', data)
}

export async function getSessions(params?: { agentId?: number; page?: number; pageSize?: number }): Promise<PagedResponse<ChatSession>> {
  const searchParams = new URLSearchParams()
  if (params?.agentId) searchParams.set('agentId', String(params.agentId))
  if (params?.page) searchParams.set('page', String(params.page))
  if (params?.pageSize) searchParams.set('pageSize', String(params.pageSize))
  const query = searchParams.toString() ? `?${searchParams.toString()}` : ''
  return apiGet(`/chat/sessions${query}`)
}

export async function getSession(sessionId: number): Promise<ChatSession> {
  return apiGet(`/chat/sessions/${sessionId}`)
}

export async function deleteSession(sessionId: number): Promise<boolean> {
  return apiDelete(`/chat/sessions/${sessionId}`)
}

export async function getMessages(sessionId: number, params?: { page?: number; pageSize?: number }): Promise<PagedResponse<ChatMessage>> {
  const searchParams = new URLSearchParams()
  if (params?.page) searchParams.set('page', String(params.page))
  if (params?.pageSize) searchParams.set('pageSize', String(params.pageSize))
  const query = searchParams.toString() ? `?${searchParams.toString()}` : ''
  return apiGet(`/chat/sessions/${sessionId}/messages${query}`)
}

export async function getRecentMessages(sessionId: number, limit?: number): Promise<ChatMessage[]> {
  const query = limit ? `?limit=${limit}` : ''
  return apiGet(`/chat/sessions/${sessionId}/messages/recent${query}`)
}

export async function sendChat(sessionId: number, data: ChatRequest): Promise<ChatResponse> {
  return apiPost(`/chat/sessions/${sessionId}/chat`, data)
}
```

- [ ] **Step 3: 创建 agents API**

```ts
import { apiGet } from './client'
import type { Agent, PagedResponse } from '../types'

export async function getAgents(params?: { page?: number; pageSize?: number }): Promise<PagedResponse<Agent>> {
  const searchParams = new URLSearchParams()
  if (params?.page) searchParams.set('page', String(params.page))
  if (params?.pageSize) searchParams.set('pageSize', String(params.pageSize))
  const query = searchParams.toString() ? `?${searchParams.toString()}` : ''
  return apiGet(`/agents${query}`)
}
```

---

### Task 4: Zustand Stores

**Files:**
- Create: `src/features/chat/stores/chatStore.ts`
- Create: `src/features/agents/stores/agentStore.ts`
- Create: `src/stores/uiStore.ts`

- [ ] **Step 1: 创建 chatStore**

```ts
import { create } from 'zustand'
import type { ChatSession, ChatMessage } from '../../types'
import * as chatApi from '../../api/chat'

interface ChatState {
  sessions: ChatSession[]
  currentSession: ChatSession | null
  messages: ChatMessage[]
  isLoading: boolean
  isSending: boolean
  setCurrentSession: (session: ChatSession | null) => void
  loadSessions: () => Promise<void>
  loadMessages: (sessionId: number) => Promise<void>
  sendMessage: (content: string, mentionedAgentId?: number) => Promise<void>
  createSession: (agentId: number) => Promise<ChatSession>
  deleteSession: (sessionId: number) => Promise<void>
}

export const useChatStore = create<ChatState>((set, get) => ({
  sessions: [],
  currentSession: null,
  messages: [],
  isLoading: false,
  isSending: false,

  setCurrentSession: (session) => set({ currentSession: session }),

  loadSessions: async () => {
    set({ isLoading: true })
    try {
      const res = await chatApi.getSessions({ page: 1, pageSize: 50 })
      set({ sessions: res.content })
    } finally {
      set({ isLoading: false })
    }
  },

  loadMessages: async (sessionId) => {
    set({ isLoading: true })
    try {
      const res = await chatApi.getMessages(sessionId, { page: 1, pageSize: 50 })
      set({ messages: res.content })
    } finally {
      set({ isLoading: false })
    }
  },

  sendMessage: async (content, mentionedAgentId) => {
    const { currentSession } = get()
    if (!currentSession) return

    set({ isSending: true })
    try {
      const userMessage: ChatMessage = {
        id: Date.now(),
        sessionId: currentSession.id,
        role: 'user',
        content,
        createdAt: new Date().toISOString(),
      }
      set((state) => ({ messages: [...state.messages, userMessage] }))

      const res = await chatApi.sendChat(currentSession.id, { content, stream: false })
      const assistantMessage: ChatMessage = {
        id: Date.now() + 1,
        sessionId: currentSession.id,
        role: 'assistant',
        content: res.content,
        totalTokens: res.totalTokens,
        createdAt: new Date().toISOString(),
      }
      set((state) => ({ messages: [...state.messages, assistantMessage] }))
    } finally {
      set({ isSending: false })
    }
  },

  createSession: async (agentId) => {
    const res = await chatApi.createSession({ agentId })
    const session: ChatSession = {
      id: res.id,
      agentId: res.agentId,
      contextStrategy: res.contextStrategy,
    }
    set((state) => ({ sessions: [session, ...state.sessions], currentSession: session }))
    return session
  },

  deleteSession: async (sessionId) => {
    await chatApi.deleteSession(sessionId)
    set((state) => ({
      sessions: state.sessions.filter((s) => s.id !== sessionId),
      currentSession: state.currentSession?.id === sessionId ? null : state.currentSession,
    }))
  },
}))
```

- [ ] **Step 2: 创建 agentStore**

```ts
import { create } from 'zustand'
import type { Agent } from '../../types'
import * as agentsApi from '../../api/agents'

interface AgentState {
  agents: Agent[]
  selectedAgent: Agent | null
  isLoading: boolean
  loadAgents: () => Promise<void>
  selectAgent: (agent: Agent | null) => void
}

export const useAgentStore = create<AgentState>((set) => ({
  agents: [],
  selectedAgent: null,
  isLoading: false,

  loadAgents: async () => {
    set({ isLoading: true })
    try {
      const res = await agentsApi.getAgents({ page: 1, pageSize: 50 })
      set({ agents: res.content.map((a) => ({ ...a, status: 'online' as const })) })
    } finally {
      set({ isLoading: false })
    }
  },

  selectAgent: (agent) => set({ selectedAgent: agent }),
}))
```

- [ ] **Step 3: 创建 uiStore**

```ts
import { create } from 'zustand'

interface UIState {
  sidebarOpen: boolean
  mentionPickerOpen: boolean
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  setMentionPickerOpen: (open: boolean) => void
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: false,
  mentionPickerOpen: false,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setMentionPickerOpen: (open) => set({ mentionPickerOpen: open }),
}))
```

---

### Task 5: 通用组件

**Files:**
- Create: `src/features/common/EmptyState.tsx`

- [ ] **Step 1: 创建 EmptyState 组件**

```tsx
interface EmptyStateProps {
  icon?: string
  title: string
  description?: string
  children?: React.ReactNode
}

export function EmptyState({ icon = '💬', title, description, children }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-6">
      <div className="text-4xl mb-4">{icon}</div>
      <div className="text-lg font-medium mb-2">{title}</div>
      {description && <div className="text-dark-textSecondary text-sm mb-4">{description}</div>}
      {children}
    </div>
  )
}
```

---

### Task 6: 智能体组件

**Files:**
- Create: `src/features/agents/components/AgentItem.tsx`
- Create: `src/features/agents/components/AgentList.tsx`
- Create: `src/features/agents/components/Sidebar.tsx`

- [ ] **Step 1: 创建 AgentItem 组件**

```tsx
import type { Agent } from '../../types'

interface AgentItemProps {
  agent: Agent
  isSelected?: boolean
  onClick: () => void
}

export function AgentItem({ agent, isSelected, onClick }: AgentItemProps) {
  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
        isSelected ? 'bg-dark-surface' : 'hover:bg-dark-surface/50'
      }`}
    >
      <div className="relative">
        <div className="w-10 h-10 rounded-full bg-dark-border flex items-center justify-center text-lg">
          {agent.avatar ? (
            <img src={agent.avatar} alt={agent.name} className="w-full h-full rounded-full" />
          ) : (
            agent.name[0]?.toUpperCase()
          )}
        </div>
        {agent.status === 'online' && (
          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-dark-bg" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-medium truncate">{agent.name}</div>
        {agent.description && (
          <div className="text-xs text-dark-textSecondary truncate">{agent.description}</div>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: 创建 AgentList 组件**

```tsx
import { useAgentStore } from '../stores/agentStore'
import { AgentItem } from './AgentItem'

export function AgentList() {
  const { agents, selectedAgent, selectAgent } = useAgentStore()

  return (
    <div className="space-y-1">
      {agents.map((agent) => (
        <AgentItem
          key={agent.id}
          agent={agent}
          isSelected={selectedAgent?.id === agent.id}
          onClick={() => selectAgent(agent)}
        />
      ))}
    </div>
  )
}
```

- [ ] **Step 3: 创建 Sidebar 组件**

```tsx
import { useChatStore } from '../../chat/stores/chatStore'
import { useAgentStore } from '../stores/agentStore'
import { useUIStore } from '../../../stores/uiStore'
import { AgentList } from './AgentList'

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen } = useUIStore()
  const { createSession, setCurrentSession, sessions } = useChatStore()
  const { selectedAgent } = useAgentStore()

  const handleNewChat = async () => {
    if (!selectedAgent) return
    const session = await createSession(selectedAgent.id)
    setCurrentSession(session)
    setSidebarOpen(false)
  }

  return (
    <>
      {/* Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed left-0 top-0 h-full w-72 bg-dark-bg border-r border-dark-border z-50 transform transition-transform ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 border-b border-dark-border">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">智能体</h2>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1 hover:bg-dark-surface rounded"
            >
              ✕
            </button>
          </div>
          <button
            onClick={handleNewChat}
            disabled={!selectedAgent}
            className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-dark-border disabled:cursor-not-allowed rounded-lg font-medium transition-colors"
          >
            新建对话
          </button>
        </div>

        <div className="p-2 overflow-y-auto h-[calc(100%-140px)]">
          <AgentList />
        </div>

        {/* 会话列表 */}
        {sessions.length > 0 && (
          <div className="absolute bottom-0 left-0 right-0 p-2 border-t border-dark-border">
            <div className="text-xs text-dark-textSecondary mb-2 px-2">最近会话</div>
            <div className="max-h-32 overflow-y-auto">
              {sessions.slice(0, 3).map((session) => (
                <div
                  key={session.id}
                  onClick={() => {
                    setCurrentSession(session)
                    setSidebarOpen(false)
                  }}
                  className="p-2 text-sm truncate hover:bg-dark-surface rounded cursor-pointer"
                >
                  会话 {session.id}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
```

---

### Task 7: 聊天组件 - Part 1

**Files:**
- Create: `src/features/chat/components/SessionHeader.tsx`
- Create: `src/features/chat/components/MessageBubble.tsx`
- Create: `src/features/chat/components/ChatArea.tsx`

- [ ] **Step 1: 创建 SessionHeader 组件**

```tsx
import { useChatStore } from '../stores/chatStore'
import { useAgentStore } from '../../agents/stores/agentStore'
import { useUIStore } from '../../../stores/uiStore'

export function SessionHeader() {
  const { currentSession, deleteSession, setCurrentSession } = useChatStore()
  const { agents } = useAgentStore()
  const { toggleSidebar } = useUIStore()

  const agent = agents.find((a) => a.id === currentSession?.agentId)

  const handleDelete = async () => {
    if (!currentSession) return
    await deleteSession(currentSession.id)
    setCurrentSession(null)
  }

  return (
    <div className="flex items-center gap-3 p-4 border-b border-dark-border">
      <button onClick={toggleSidebar} className="p-2 hover:bg-dark-surface rounded-lg">
        ☰
      </button>
      <div className="flex-1">
        <div className="font-medium">{agent?.name || '新对话'}</div>
        {currentSession && (
          <div className="text-xs text-dark-textSecondary">会话 ID: {currentSession.id}</div>
        )}
      </div>
      {currentSession && (
        <button
          onClick={handleDelete}
          className="p-2 text-red-500 hover:bg-dark-surface rounded-lg"
          title="删除会话"
        >
          🗑️
        </button>
      )}
    </div>
  )
}
```

- [ ] **Step 2: 创建 MessageBubble 组件**

```tsx
import type { ChatMessage } from '../../../types'

interface MessageBubbleProps {
  message: ChatMessage
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div
        className={`max-w-[80%] px-4 py-2 rounded-2xl ${
          isUser
            ? 'bg-blue-600 text-white rounded-br-md'
            : 'bg-dark-surface text-white rounded-bl-md'
        }`}
      >
        <div className="whitespace-pre-wrap break-words">{message.content}</div>
        <div className={`text-xs mt-1 ${isUser ? 'text-blue-200' : 'text-dark-textSecondary'}`}>
          {message.createdAt && new Date(message.createdAt).toLocaleTimeString()}
          {message.totalTokens && ` · ${message.totalTokens} tokens`}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: 创建 ChatArea 组件**

```tsx
import { useEffect, useRef } from 'react'
import { useChatStore } from '../stores/chatStore'
import { MessageBubble } from './MessageBubble'
import { EmptyState } from '../../common/EmptyState'

export function ChatArea() {
  const { currentSession, messages, isLoading, loadMessages } = useChatStore()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (currentSession) {
      loadMessages(currentSession.id)
    }
  }, [currentSession?.id])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (!currentSession) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <EmptyState
          icon="💬"
          title="开始新对话"
          description="从左侧选择智能体，开始聊天"
        />
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto p-4">
        {isLoading && messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-dark-textSecondary">加载中...</div>
          </div>
        ) : messages.length === 0 ? (
          <EmptyState
            icon="👋"
            title="发送消息开始对话"
            description="输入内容后按发送按钮"
          />
        ) : (
          messages.map((msg) => <MessageBubble key={msg.id} message={msg} />)
        )}
        <div ref={messagesEndRef} />
      </div>
    </div>
  )
}
```

---

### Task 8: @智能体选择功能

**Files:**
- Create: `src/features/chat/components/AgentMentionPicker.tsx`

- [ ] **Step 1: 创建 AgentMentionPicker 组件**

```tsx
import { useState, useEffect, useRef } from 'react'
import { useAgentStore } from '../../agents/stores/agentStore'
import type { Agent } from '../../../types'

interface AgentMentionPickerProps {
  onSelect: (agent: Agent) => void
  onClose: () => void
  position?: { top: number; left: number }
}

export function AgentMentionPicker({ onSelect, onClose, position }: AgentMentionPickerProps) {
  const { agents } = useAgentStore()
  const [filter, setFilter] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const filteredAgents = agents.filter((a) =>
    a.name.toLowerCase().includes(filter.toLowerCase())
  )

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    setSelectedIndex(0)
  }, [filter])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((i) => Math.min(i + 1, filteredAgents.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && filteredAgents[selectedIndex]) {
      e.preventDefault()
      onSelect(filteredAgents[selectedIndex])
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    }
  }

  return (
    <div
      className="absolute bottom-full mb-2 w-64 bg-dark-surface border border-dark-border rounded-lg shadow-lg overflow-hidden z-50"
      style={position ? { top: position.top, left: position.left } : {}}
    >
      <div className="p-2 border-b border-dark-border">
        <input
          ref={inputRef}
          type="text"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="搜索智能体..."
          className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-sm focus:outline-none focus:border-blue-500"
        />
      </div>
      <div className="max-h-48 overflow-y-auto">
        {filteredAgents.length === 0 ? (
          <div className="p-4 text-center text-dark-textSecondary text-sm">未找到智能体</div>
        ) : (
          filteredAgents.map((agent, index) => (
            <div
              key={agent.id}
              onClick={() => onSelect(agent)}
              className={`flex items-center gap-3 px-3 py-2 cursor-pointer ${
                index === selectedIndex ? 'bg-dark-border' : 'hover:bg-dark-border/50'
              }`}
            >
              <div className="w-8 h-8 rounded-full bg-dark-border flex items-center justify-center text-sm">
                {agent.avatar ? (
                  <img src={agent.avatar} alt={agent.name} className="w-full h-full rounded-full" />
                ) : (
                  agent.name[0]?.toUpperCase()
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate">{agent.name}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
```

---

### Task 9: 聊天组件 - Part 2 (ChatInput)

**Files:**
- Create: `src/features/chat/components/ChatInput.tsx`

- [ ] **Step 1: 创建 ChatInput 组件**

```tsx
import { useState, useRef, useCallback } from 'react'
import { useChatStore } from '../stores/chatStore'
import { useUIStore } from '../../../stores/uiStore'
import { AgentMentionPicker } from './AgentMentionPicker'
import type { Agent } from '../../../types'

export function ChatInput() {
  const [input, setInput] = useState('')
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const { sendMessage, isSending, currentSession } = useChatStore()
  const { mentionPickerOpen, setMentionPickerOpen } = useUIStore()

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setInput(value)
    if (value.endsWith('@')) {
      setMentionPickerOpen(true)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleSend = async () => {
    if (!input.trim() || isSending || !currentSession) return
    const content = input.trim()
    setInput('')
    setSelectedAgent(null)
    await sendMessage(content, selectedAgent?.id)
  }

  const handleAgentSelect = (agent: Agent) => {
    setSelectedAgent(agent)
    setMentionPickerOpen(false)
    setInput((prev) => prev.replace(/@$/, `@${agent.name} `))
    inputRef.current?.focus()
  }

  const handleRemoveAgent = () => {
    setSelectedAgent(null)
  }

  return (
    <div className="p-4 border-t border-dark-border">
      {selectedAgent && (
        <div className="flex items-center gap-2 mb-2">
          <div className="flex items-center gap-1 px-2 py-1 bg-dark-surface rounded-full text-sm">
            <span>@{selectedAgent.name}</span>
            <button
              onClick={handleRemoveAgent}
              className="ml-1 w-4 h-4 flex items-center justify-center rounded-full hover:bg-dark-border"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="relative flex items-end gap-2">
        {mentionPickerOpen && (
          <AgentMentionPicker
            onSelect={handleAgentSelect}
            onClose={() => setMentionPickerOpen(false)}
          />
        )}

        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={currentSession ? '输入消息...' : '请先选择会话'}
          disabled={!currentSession || isSending}
          className="flex-1 px-4 py-3 bg-dark-surface border border-dark-border rounded-2xl text-base focus:outline-none focus:border-blue-500 disabled:opacity-50"
        />

        <button
          onClick={handleSend}
          disabled={!input.trim() || isSending || !currentSession}
          className="px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-dark-border disabled:cursor-not-allowed rounded-2xl font-medium transition-colors"
        >
          {isSending ? '...' : '发送'}
        </button>
      </div>
    </div>
  )
}
```

---

### Task 10: ChatLayout 整合

**Files:**
- Create: `src/features/chat/components/ChatLayout.tsx`

- [ ] **Step 1: 创建 ChatLayout 组件**

```tsx
import { useEffect } from 'react'
import { useChatStore } from '../stores/chatStore'
import { useAgentStore } from '../../agents/stores/agentStore'
import { Sidebar } from '../../agents/components/Sidebar'
import { SessionHeader } from './SessionHeader'
import { ChatArea } from './ChatArea'
import { ChatInput } from './ChatInput'

export default function ChatLayout() {
  const { loadSessions } = useChatStore()
  const { loadAgents } = useAgentStore()

  useEffect(() => {
    loadAgents()
    loadSessions()
  }, [])

  return (
    <div className="h-screen flex bg-dark-bg">
      <Sidebar />

      <div className="flex-1 flex flex-col max-w-3xl mx-auto">
        <SessionHeader />
        <ChatArea />
        <ChatInput />
      </div>
    </div>
  )
}
```

- [ ] **Step 2: 更新 App.tsx 使用 ChatLayout**

```tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import ChatLayout from './features/chat/components/ChatLayout'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ChatLayout />} />
        <Route path="/chat/:sessionId" element={<ChatLayout />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
```

---

### Task 11: 添加 UnoCSS 导入

**Files:**
- Modify: `src/main.tsx`

- [ ] **Step 1: 添加 UnoCSS 导入**

```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import 'virtual:uno.css'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

---

## 自检清单

- [ ] 所有文件路径正确
- [ ] API 路径与 chat-demo.md 一致
- [ ] UnoCSS 配置完整
- [ ] 组件结构清晰
- [ ] @智能体选择功能完整

---

Plan complete and saved to `docs/superpowers/plans/2026-04-22-ai-chat-implementation.md`.

**Two execution options:**

**1. Subagent-Driven (recommended)** - I dispatch a fresh subagent per task, review between tasks, fast iteration

**2. Inline Execution** - Execute tasks in this session using executing-plans, batch execution with checkpoints

Which approach?
