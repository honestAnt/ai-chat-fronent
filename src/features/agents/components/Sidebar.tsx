import { useChatStore } from '../../chat/stores/chatStore'
import { useAgentStore } from '../stores/agentStore'
import { useUIStore } from '../../../stores/uiStore'

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen } = useUIStore()
  const { createSession, setCurrentSession, sessions, currentSession } = useChatStore()
  const { agents } = useAgentStore()

  const handleNewChat = async () => {
    const session = await createSession()
    setCurrentSession(session)
    setSidebarOpen(false)
  }

  const getSessionTitle = (session: { name?: string; agentId?: string | number }) => {
    if (session.name) return session.name
    if (!session.agentId) return '新对话'
    const agent = agents.find((a) => a.id === session.agentId)
    return agent?.name || `智能体 ${session.agentId}`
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
            <h2 className="font-semibold">聊天记录</h2>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1 hover:bg-dark-surface rounded"
            >
              ✕
            </button>
          </div>
          <button
            onClick={handleNewChat}
            className="w-full py-2 px-4 bg-green-primary hover:bg-green-light rounded-lg font-medium transition-colors"
          >
            新建对话
          </button>
        </div>

        {/* 会话列表 */}
        <div className="overflow-y-auto h-[calc(100%-80px)]">
          {sessions.length === 0 ? (
            <div className="p-4 text-center text-dark-textSecondary text-sm">
              暂无聊天记录
            </div>
          ) : (
            sessions.map((session) => (
              <div
                key={session.id}
                onClick={() => {
                  setCurrentSession(session)
                  setSidebarOpen(false)
                }}
                className={`p-3 border-b border-dark-border cursor-pointer transition-colors ${
                  currentSession?.id === session.id
                    ? 'bg-dark-surface'
                    : 'hover:bg-dark-surface/50'
                }`}
              >
                <div className="font-medium text-sm truncate">
                  {getSessionTitle(session)}
                </div>
                <div className="text-xs text-dark-textSecondary truncate mt-1">
                  会话 {String(session.id).slice(-8)}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  )
}