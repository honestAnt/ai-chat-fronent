import { create } from 'zustand'
import type { ChatSession, ChatMessage } from '../../../types'
import * as chatApi from '../../../api/chat'

interface ChatState {
  sessions: ChatSession[]
  currentSession: ChatSession | null
  messages: ChatMessage[]
  isLoading: boolean
  isSending: boolean
  isThinking: boolean
  setCurrentSession: (session: ChatSession | null) => void
  loadSessions: () => Promise<void>
  loadMessages: (sessionId: string | number) => Promise<void>
  sendMessage: (content: string, clientAgentId?: string | number) => Promise<void>
  createSession: (agentId?: string | number) => Promise<ChatSession>
  deleteSession: (sessionId: string | number) => Promise<void>
  renameSession: (sessionId: string | number, name: string) => Promise<void>
}

export const useChatStore = create<ChatState>((set, get) => ({
  sessions: [],
  currentSession: null,
  messages: [],
  isLoading: false,
  isSending: false,
  isThinking: false,

  setCurrentSession: (session) => set({ currentSession: session, messages: [] }),

  loadSessions: async () => {
    set({ isLoading: true })
    try {
      const res = await chatApi.getSessions({ page: 1, pageSize: 50 })
      const sessions = res.items || []
      set({ sessions })
    } finally {
      set({ isLoading: false })
    }
  },

  loadMessages: async (sessionId) => {
    set({ isLoading: true })
    try {
      const res = await chatApi.getMessages(sessionId, { page: 1, pageSize: 50 })
      const messages = res.items || []
      set({ messages })
    } catch (e) {
      console.error('loadMessages error:', e)
    } finally {
      set({ isLoading: false })
    }
  },

  sendMessage: async (content, clientAgentId) => {
    const { currentSession } = get()
    if (!currentSession || !currentSession.id) {
      console.error('No current session or session id')
      return
    }

    const sessionId = currentSession.id
    const userMessageId = Date.now()

    // Add user message
    const userMessage: ChatMessage = {
      id: userMessageId,
      sessionId: sessionId,
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
    }
    set((state) => ({ messages: [...state.messages, userMessage], isThinking: true }))

    // Use non-streaming API
    try {
      const result = await chatApi.sendChat(sessionId, { content, clientAgentId, stream: false })
      const assistantMessage: ChatMessage = {
        id: userMessageId + 1,
        sessionId: sessionId,
        role: 'assistant',
        content: result.content || '',
        thinking: result.thinking,
        createdAt: new Date().toISOString(),
        totalTokens: result.totalTokens,
      }
      set((state) => ({
        isThinking: false,
        messages: [...state.messages, assistantMessage],
      }))
    } catch (error) {
      console.error('Chat error:', error)
      const errorMessage: ChatMessage = {
        id: userMessageId + 1,
        sessionId: sessionId,
        role: 'assistant',
        content: `Error: ${error instanceof Error ? error.message : String(error)}`,
        createdAt: new Date().toISOString(),
      }
      set((state) => ({
        isThinking: false,
        messages: [...state.messages, errorMessage],
      }))
    }
  },

  createSession: async (agentId?: string | number) => {
    const res = await chatApi.createSession({ agentId })
    const session: ChatSession = {
      id: res.id,
      agentId: res.agentId ?? agentId,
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

  renameSession: async (sessionId, name) => {
    const updated = await chatApi.updateSession(sessionId, { name })
    set((state) => ({
      sessions: state.sessions.map((s) => s.id === sessionId ? { ...s, name: updated.name } : s),
      currentSession: state.currentSession?.id === sessionId ? { ...state.currentSession, name: updated.name } : state.currentSession,
    }))
  },
}))