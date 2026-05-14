import { useEffect } from 'react'
import { useChatStore } from '../stores/chatStore'
import { useAgentStore } from '../../agents/stores/agentStore'
import { Sidebar } from '../../agents/components/Sidebar'
import { SessionHeader } from './SessionHeader'
import { ChatArea } from './ChatArea'
import { ChatInput } from './ChatInput'
import { TaskListPanel } from './TaskListPanel'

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

      <div className="flex-1 flex flex-col">
        <SessionHeader />
        <ChatArea />
        <ChatInput />
      </div>

      <TaskListPanel />
    </div>
  )
}