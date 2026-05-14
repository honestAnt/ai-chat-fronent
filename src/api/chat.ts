import JSONBig from 'json-bigint'
import type { CreateSessionRequest, ChatSession, ChatMessage, ChatRequest } from '../types'

const BASE_URL = '/abioclaw/v1'

const headers = {
  'Content-Type': 'application/json',
  'X-Tenant-Id': '1',
}

const JSONBigInt = JSONBig({ storeAsString: true })

async function parseResponse<T>(response: Response): Promise<T> {
  const text = await response.text()
  try {
    return JSONBigInt.parse(text) as T
  } catch {
    return text as unknown as T
  }
}

interface PagedResponse<T> {
  items: T[]
  meta: {
    currentPage: number
    lastPage: number
    total: number
  }
}

export async function createSession(data: CreateSessionRequest): Promise<ChatSession> {
  const res = await fetch(`${BASE_URL}/chat/sessions`, {
    method: 'POST',
    headers,
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error(`API Error: ${res.status}`)
  const json = await parseResponse<{ data: ChatSession }>(res)
  return json.data
}

export async function getSessions(params?: { agentId?: string | number; page?: number; pageSize?: number }): Promise<PagedResponse<ChatSession>> {
  const searchParams = new URLSearchParams()
  if (params?.agentId) searchParams.set('agentId', String(params.agentId))
  if (params?.page) searchParams.set('page', String(params.page))
  if (params?.pageSize) searchParams.set('pageSize', String(params.pageSize))
  const query = searchParams.toString() ? `?${searchParams.toString()}` : ''
  const res = await fetch(`${BASE_URL}/chat/sessions${query}`, {
    method: 'GET',
    headers,
  })
  if (!res.ok) throw new Error(`API Error: ${res.status}`)
  const json = await parseResponse<{ data?: { content?: ChatSession[]; items?: ChatSession[]; totalElements?: number; totalPages?: number; page?: number; pageSize?: number }; items?: ChatSession[]; content?: ChatSession[] }>(res)

  // Handle wrapped format { data: { content: [...] } }
  if (json.data) {
    if (json.data.content) {
      return {
        items: json.data.content,
        meta: {
          currentPage: json.data.page || 1,
          lastPage: json.data.totalPages || 1,
          total: json.data.totalElements || json.data.content.length,
        }
      }
    }
    if (json.data.items) {
      return json.data as unknown as PagedResponse<ChatSession>
    }
  }

  // Handle direct items format
  if (json.items) {
    return json as unknown as PagedResponse<ChatSession>
  }

  // Handle direct content format
  if (json.content) {
    return {
      items: json.content,
      meta: { currentPage: 1, lastPage: 1, total: json.content.length }
    }
  }

  return json as unknown as PagedResponse<ChatSession>
}

export async function getSession(sessionId: string | number): Promise<ChatSession> {
  const res = await fetch(`${BASE_URL}/chat/sessions/${sessionId}`, {
    method: 'GET',
    headers,
  })
  if (!res.ok) throw new Error(`API Error: ${res.status}`)
  return parseResponse<ChatSession>(res)
}

export async function deleteSession(sessionId: string | number): Promise<boolean> {
  const res = await fetch(`${BASE_URL}/chat/sessions/${sessionId}`, {
    method: 'DELETE',
    headers,
  })
  if (!res.ok) throw new Error(`API Error: ${res.status}`)
  return true
}

export async function updateSession(sessionId: string | number, data: { name?: string }): Promise<ChatSession> {
  const res = await fetch(`${BASE_URL}/chat/sessions/${sessionId}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error(`API Error: ${res.status}`)
  const json = await parseResponse<{ data: ChatSession }>(res)
  return json.data
}

export async function getMessages(sessionId: string | number, params?: { page?: number; pageSize?: number }): Promise<PagedResponse<ChatMessage>> {
  const searchParams = new URLSearchParams()
  if (params?.page) searchParams.set('page', String(params.page))
  if (params?.pageSize) searchParams.set('pageSize', String(params.pageSize))
  const query = searchParams.toString() ? `?${searchParams.toString()}` : ''
  const res = await fetch(`${BASE_URL}/chat/sessions/${sessionId}/messages${query}`, {
    method: 'GET',
    headers,
  })
  if (!res.ok) throw new Error(`API Error: ${res.status}`)
  const json = await parseResponse<{ data?: { content?: string | ChatMessage; items?: ChatMessage[]; totalElements?: number; totalPages?: number; page?: number; pageSize?: number; role?: string; totalTokens?: number }; items?: ChatMessage[]; content?: ChatMessage[] }>(res)

  // Handle wrapped format { data: { content: "..." } } where content is a single message string
  if (json.data) {
    // If content is a string (single message), wrap it in array
    if (typeof json.data.content === 'string') {
      return {
        items: [{
          id: Date.now(),
          sessionId,
          role: (json.data.role as 'user' | 'assistant') || 'assistant',
          content: json.data.content,
          createdAt: new Date().toISOString(),
          totalTokens: json.data.totalTokens,
        }],
        meta: {
          currentPage: json.data.page || 1,
          lastPage: json.data.totalPages || 1,
          total: json.data.totalElements || 1,
        }
      }
    }
    // If content is an array of messages
    if (Array.isArray(json.data.content)) {
      return {
        items: json.data.content,
        meta: {
          currentPage: json.data.page || 1,
          lastPage: json.data.totalPages || 1,
          total: json.data.totalElements || json.data.content.length,
        }
      }
    }
    if (json.data.items) {
      return json.data as unknown as PagedResponse<ChatMessage>
    }
  }

  // Handle direct items format
  if (json.items) {
    return json as unknown as PagedResponse<ChatMessage>
  }

  // Handle direct content format
  if (json.content) {
    if (Array.isArray(json.content)) {
      return {
        items: json.content,
        meta: { currentPage: 1, lastPage: 1, total: json.content.length }
      }
    }
  }

  console.warn('Unexpected getMessages response format:', json)
  return { items: [], meta: { currentPage: 1, lastPage: 1, total: 0 } }
}

export async function getRecentMessages(sessionId: string | number, limit?: number): Promise<ChatMessage[]> {
  const query = limit ? `?limit=${limit}` : ''
  const res = await fetch(`${BASE_URL}/chat/sessions/${sessionId}/messages/recent${query}`, {
    method: 'GET',
    headers,
  })
  if (!res.ok) throw new Error(`API Error: ${res.status}`)
  const json = await parseResponse<{ data?: ChatMessage[]; items?: ChatMessage[] }>(res)
  if (json.data) return json.data
  if (json.items) return json.items
  return json as unknown as ChatMessage[]
}

// Non-streaming chat
export async function sendChat(sessionId: string | number, data: ChatRequest): Promise<{ content: string; thinking?: string; totalTokens?: number }> {
  const res = await fetch(`${BASE_URL}/chat/sessions/${sessionId}/chat`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ ...data, stream: false }),
  })
  if (!res.ok) throw new Error(`API Error: ${res.status}`)
  const json = await parseResponse<{ data?: { content?: string; thinking?: string; totalTokens?: number; summaryUsed?: string }; content?: string; thinking?: string; totalTokens?: number }>(res)

  // Handle wrapped format { data: { content: "..." } }
  if (json.data && typeof json.data.content === 'string') {
    return {
      content: json.data.content,
      thinking: json.data.summaryUsed?.replace(/^\[LLM Error:.*\]$/, '') || undefined,
      totalTokens: json.data.totalTokens,
    }
  }

  // Handle direct format
  return {
    content: json.content || '',
    thinking: json.thinking,
    totalTokens: json.totalTokens,
  }
}