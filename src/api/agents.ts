import { apiGet } from './client'
import type { Agent } from '../types'

interface AgentsResponse {
  items: Agent[]
  meta: {
    currentPage: number
    lastPage: number
    total: number
  }
}

export async function getAgents(params?: { page?: number; pageSize?: number }): Promise<AgentsResponse> {
  const searchParams = new URLSearchParams()
  if (params?.page) searchParams.set('page', String(params.page))
  if (params?.pageSize) searchParams.set('pageSize', String(params.pageSize))
  const query = searchParams.toString() ? `?${searchParams.toString()}` : ''
  return apiGet(`/agents${query}`)
}

export interface ClientAgent {
  agentId: string | number
  agentName: string
  clientAgentId: string | number
}

export interface ClientWithAgents {
  clientId: string | number
  clientName: string
  agents: ClientAgent[]
}

interface ClientsWithAgentsResponse {
  items: ClientWithAgents[]
  meta: {
    currentPage: number
    lastPage: number
    total: number
  }
}

export async function getClientsWithAgents(params?: {
  page?: number
  pageSize?: number
  keyword?: string
}): Promise<ClientsWithAgentsResponse> {
  const parts: string[] = []
  if (params?.page) parts.push(`page=${params.page}`)
  if (params?.pageSize) parts.push(`pageSize=${params.pageSize}`)
  if (params?.keyword) parts.push(`keyword=${params.keyword}`)
  const query = parts.length > 0 ? `?${parts.join('&')}` : ''
  return apiGet(`/client-agents/clients-with-agents${query}`)
}