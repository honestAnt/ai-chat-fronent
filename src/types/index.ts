// 智能体类型
export interface Agent {
  id: string | number
  name: string
  description?: string
  avatar?: string
  status?: 'online' | 'offline'
}

// 会话类型
export interface ChatSession {
  id: string | number
  name?: string
  agentId?: string | number
  contextStrategy?: string
  createdAt?: string
  updatedAt?: string
}

// 消息类型
export interface ChatMessage {
  id: string | number
  sessionId: string | number
  role: 'user' | 'assistant'
  content: string
  thinking?: string
  createdAt?: string
  totalTokens?: number
}

// API请求/响应类型
export interface CreateSessionRequest {
  agentId?: string | number
}

export interface CreateSessionResponse {
  id: string | number
  agentId: string | number
  contextStrategy: string
}

export interface ChatRequest {
  content: string
  clientAgentId?: string | number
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