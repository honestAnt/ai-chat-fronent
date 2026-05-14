import { useState, useMemo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { ChatMessage } from '../../../types'

interface Task {
  name: string
  description: string
}

interface MessageBubbleProps {
  message: ChatMessage
  onTasksDetected?: (tasks: Task[], sessionId: string | number, clientAgentId?: string | number) => void
}

function parseContent(content: string): { thinking: string | null; body: string; tasks: Task[] } {
  // Extract thinking content
  const thinkMatch = content.match(/<think>([\s\S]*?)<\/think>/)
  let thinking: string | null = null
  let body = content

  if (thinkMatch) {
    thinking = thinkMatch[1].trim()
    body = content.replace(/<think>[\s\S]*?<\/think>/, '').trim()
  }

  // Extract task content
  const tasks: Task[] = []
  const taskMatch = body.match(/<tasks>([\s\S]*?)<\/tasks>/)

  if (taskMatch && taskMatch[1]) {
    try {
      const taskContent = taskMatch[1].trim()
      // Remove code block markers if present
      const jsonStr = taskContent.replace(/^```json\n?/, '').replace(/\n?```$/, '').trim()
      const parsedTasks = JSON.parse(jsonStr)
      if (Array.isArray(parsedTasks)) {
        tasks.push(...parsedTasks)
      }
    } catch (e) {
      console.error('Failed to parse tasks:', e)
    }
    body = body.replace(/<tasks>[\s\S]*?<\/tasks>/, '').trim()
  }

  return { thinking, body, tasks }
}

export function MessageBubble({ message, onTasksDetected }: MessageBubbleProps) {
  const isUser = message.role === 'user'
  const [thinkingExpanded, setThinkingExpanded] = useState(false)
  const [tasksAcknowledged, setTasksAcknowledged] = useState(false)

  const { thinking: extractedThinking, body, tasks } = useMemo(
    () => parseContent(message.content),
    [message.content]
  )

  const thinking = message.thinking || extractedThinking

  // Handle task confirmation
  const handleConfirmTasks = () => {
    if (onTasksDetected && tasks.length > 0) {
      onTasksDetected(tasks, message.sessionId)
      setTasksAcknowledged(true)
    }
  }

  // Check for LLM error and replace with user-friendly message
  const displayBody = body?.includes('LLM Error:') ? '服务器繁忙，请稍后重试' : body

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div
        className={`max-w-[80%] px-4 py-2 rounded-2xl ${
          isUser
            ? 'bg-green-primary text-white rounded-br-md'
            : 'bg-dark-surface text-black rounded-bl-md'
        }`}
      >
        {thinking && (
          <div className="mb-2">
            <button
              onClick={() => setThinkingExpanded(!thinkingExpanded)}
              className={`text-xs flex items-center gap-1 hover:opacity-80 ${
                isUser ? 'text-green-200' : 'text-gray-500'
              }`}
            >
              <span>{thinkingExpanded ? '▼' : '▶'}</span>
              <span>思考过程</span>
            </button>
            {thinkingExpanded && (
              <div className={`mt-2 text-sm whitespace-pre-wrap break-words ${
                isUser ? 'text-green-100' : 'text-gray-600'
              }`}>
                {thinking}
              </div>
            )}
          </div>
        )}
        {thinking && thinkingExpanded && (
          <div className={`text-xs mb-2 ${isUser ? 'text-green-200' : 'text-gray-400'}`}>
            ───────
          </div>
        )}

        {/* Task notification area */}
        {tasks.length > 0 && !tasksAcknowledged && !isUser && (
          <div className="mb-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">📋</span>
              <span className="font-medium text-yellow-800">检测到 {tasks.length} 个任务待确认</span>
            </div>
            <div className="text-sm text-yellow-700 mb-2">
              {tasks.map(t => t.name).join('、')}
            </div>
            <button
              onClick={handleConfirmTasks}
              className="px-3 py-1 bg-yellow-500 text-white text-sm rounded hover:bg-yellow-600 transition-colors"
            >
              点击确认任务
            </button>
          </div>
        )}

        {displayBody && (
          <div className="whitespace-pre-wrap break-words">
            {isUser ? (
              <span>{displayBody}</span>
            ) : (
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                  code: ({ children, className }) => {
                    const isInline = !className
                    return isInline ? (
                      <code className="bg-gray-100 px-1 rounded text-sm">{children}</code>
                    ) : (
                      <code className="block bg-gray-100 p-2 rounded text-sm overflow-x-auto">{children}</code>
                    )
                  },
                  pre: ({ children }) => <pre className="bg-gray-100 p-2 rounded overflow-x-auto mb-2">{children}</pre>,
                  ul: ({ children }) => <ul className="list-disc pl-5 mb-2">{children}</ul>,
                  ol: ({ children }) => <ol className="list-decimal pl-5 mb-2">{children}</ol>,
                  a: ({ href, children }) => (
                    <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">
                      {children}
                    </a>
                  ),
                  h1: ({ children }) => <h1 className="text-xl font-bold mb-2">{children}</h1>,
                  h2: ({ children }) => <h2 className="text-lg font-bold mb-2">{children}</h2>,
                  h3: ({ children }) => <h3 className="text-base font-bold mb-2">{children}</h3>,
                  blockquote: ({ children }) => (
                    <blockquote className="border-l-4 border-gray-300 pl-4 italic mb-2">{children}</blockquote>
                  ),
                }}
              >
                {displayBody}
              </ReactMarkdown>
            )}
          </div>
        )}
        <div className={`text-xs mt-1 ${isUser ? 'text-green-200' : 'text-gray-400'}`}>
          {message.createdAt && new Date(message.createdAt).toLocaleTimeString()}
          {message.totalTokens && ` · ${message.totalTokens} tokens`}
        </div>
      </div>
    </div>
  )
}