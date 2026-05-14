import { create } from 'zustand'
import type { Agent } from '../../../types'
import * as agentsApi from '../../../api/agents'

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
      const agents = res.items || []
      set({ agents: agents.map((a: Agent) => ({ ...a, status: (a.status as string) === 'actived' ? 'online' as const : 'offline' as const })) })
    } catch (e) {
      console.error('loadAgents error:', e)
    } finally {
      set({ isLoading: false })
    }
  },

  selectAgent: (agent) => set({ selectedAgent: agent }),
}))