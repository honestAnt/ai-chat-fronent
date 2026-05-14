import { useState, useEffect, useRef, useCallback } from 'react'
import { getClientsWithAgents, ClientWithAgents, ClientAgent } from '../../../api/agents'

interface AgentMentionPickerProps {
  onSelect: (agent: { id: string | number; name: string }) => void
  onClose: () => void
  position?: { top: number; left: number }
}

export function AgentMentionPicker({ onSelect, onClose, position }: AgentMentionPickerProps) {
  const [clients, setClients] = useState<ClientWithAgents[]>([])
  const [filter, setFilter] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [page, setPage] = useState(1)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const debounceRef = useRef<NodeJS.Timeout>()

  const loadClients = useCallback(async (pageNum: number, keyword: string, append: boolean = false) => {
    if (pageNum === 1) {
      setIsLoading(true)
    } else {
      setIsLoadingMore(true)
    }

    try {
      const res = await getClientsWithAgents({ page: pageNum, pageSize: 20, keyword })
      const items = res.items || []
      const meta = res.meta || {}

      if (append) {
        setClients(prev => [...prev, ...items])
      } else {
        setClients(items)
      }

      setHasMore(meta.currentPage < meta.lastPage)
    } catch (e) {
      console.error('Failed to load clients:', e)
    } finally {
      setIsLoading(false)
      setIsLoadingMore(false)
    }
  }, [])

  useEffect(() => {
    loadClients(1, '')
  }, [loadClients])

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }
    debounceRef.current = setTimeout(() => {
      setPage(1)
      loadClients(1, filter)
    }, 300)

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [filter, loadClients])

  const handleScroll = useCallback(() => {
    if (!listRef.current || isLoadingMore || !hasMore) return

    const { scrollTop, scrollHeight, clientHeight } = listRef.current
    if (scrollTop + clientHeight >= scrollHeight - 50) {
      const nextPage = page + 1
      setPage(nextPage)
      loadClients(nextPage, filter, true)
    }
  }, [isLoadingMore, hasMore, page, filter, loadClients])

  const filteredClients = clients.map(client => ({
    ...client,
    agents: client.agents.filter(a =>
      a.agentName.toLowerCase().includes(filter.toLowerCase()) ||
      client.clientName.toLowerCase().includes(filter.toLowerCase())
    )
  })).filter(c => c.agents.length > 0)

  const flatAgents = filteredClients.flatMap(c =>
    c.agents.map(a => ({ ...a, clientName: c.clientName }))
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
      setSelectedIndex((i) => Math.min(i + 1, flatAgents.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && flatAgents[selectedIndex]) {
      e.preventDefault()
      const agent = flatAgents[selectedIndex]
      onSelect({ id: agent.clientAgentId, name: agent.agentName })
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    }
  }

  const handleAgentSelect = (agent: ClientAgent) => {
    onSelect({ id: agent.clientAgentId, name: agent.agentName })
  }

  let currentIndex = 0

  return (
    <div
      className="absolute bottom-full mb-2 w-72 bg-dark-surface border border-dark-border rounded-lg shadow-lg overflow-hidden z-50"
      style={position ? { top: position.top, left: position.left } : {}}
    >
      <div className="p-2 border-b border-dark-border">
        <input
          ref={inputRef}
          type="text"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="搜索客户端或智能体..."
          className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-sm focus:outline-none focus:border-green-light"
        />
      </div>
      <div
        ref={listRef}
        className="max-h-64 overflow-y-auto"
        onScroll={handleScroll}
      >
        {isLoading ? (
          <div className="p-4 text-center text-dark-textSecondary text-sm">加载中...</div>
        ) : flatAgents.length === 0 ? (
          <div className="p-4 text-center text-dark-textSecondary text-sm">未找到智能体</div>
        ) : (
          filteredClients.map((client) => (
            <div key={client.clientId}>
              <div className="px-3 py-1.5 text-xs text-gray-500 bg-dark-bg">
                {client.clientName}
              </div>
              {client.agents.map((agent) => {
                const itemIndex = currentIndex++
                return (
                  <div
                    key={agent.clientAgentId}
                    onClick={() => handleAgentSelect(agent)}
                    className={`flex items-center gap-3 px-3 py-2 cursor-pointer ${
                      itemIndex === selectedIndex ? 'bg-dark-border' : 'hover:bg-dark-border/50'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-full bg-green-primary/20 flex items-center justify-center text-sm text-green-primary">
                      {agent.agentName[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate">{agent.agentName}</div>
                    </div>
                  </div>
                )
              })}
            </div>
          ))
        )}
        {isLoadingMore && (
          <div className="p-2 text-center text-dark-textSecondary text-xs">加载更多...</div>
        )}
        {!hasMore && flatAgents.length > 0 && (
          <div className="p-2 text-center text-dark-textSecondary text-xs">没有更多了</div>
        )}
      </div>
    </div>
  )
}