import type { Agent } from '../../../types'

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