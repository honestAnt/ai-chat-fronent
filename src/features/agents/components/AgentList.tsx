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