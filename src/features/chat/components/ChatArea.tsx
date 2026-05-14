import { useEffect, useRef, useState } from 'react'
import { useChatStore } from '../stores/chatStore'
import { MessageBubble } from './MessageBubble'
import { ThinkingIndicator } from './ThinkingIndicator'
import { TaskConfirmModal } from './TaskConfirmModal'
import { EmptyState } from '../../common/EmptyState'

interface Task {
  name: string
  description: string
}

export function ChatArea() {
  const { currentSession, messages, isLoading, isThinking, loadMessages } = useChatStore()
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [taskModal, setTaskModal] = useState<{ tasks: Task[]; sessionId: string | number; clientAgentId?: string | number } | null>(null)

  useEffect(() => {
    if (currentSession) {
      loadMessages(currentSession.id)
    }
  }, [currentSession?.id])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleTasksDetected = (tasks: Task[], sessionId: string | number, clientAgentId?: string | number) => {
    setTaskModal({ tasks, sessionId, clientAgentId })
  }

  const handleTaskConfirm = () => {
    setTaskModal(null)
    // Could show a success toast here
  }

  const handleTaskCancel = () => {
    setTaskModal(null)
  }

  if (!currentSession) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <EmptyState
          icon="💬"
          title="开始新对话"
          description="从左侧选择智能体，开始聊天"
        />
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto p-4">
        {isLoading && messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-dark-textSecondary">加载中...</div>
          </div>
        ) : messages.length === 0 ? (
          <EmptyState
            icon="👋"
            title="发送消息开始对话"
            description="输入内容后按发送按钮"
          />
        ) : (
          messages.map((msg) => <MessageBubble key={msg.id} message={msg} onTasksDetected={handleTasksDetected} />)
        )}
        {isThinking && <ThinkingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {taskModal && (
        <TaskConfirmModal
          tasks={taskModal.tasks}
          sessionId={taskModal.sessionId}
          clientAgentId={taskModal.clientAgentId}
          onConfirm={handleTaskConfirm}
          onCancel={handleTaskCancel}
        />
      )}
    </div>
  )
}