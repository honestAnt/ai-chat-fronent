import { useState, useRef } from 'react'
import { useChatStore } from '../stores/chatStore'
import { useUIStore } from '../../../stores/uiStore'
import { AgentMentionPicker } from './AgentMentionPicker'
import type { Agent } from '../../../types'

export function ChatInput() {
  const [input, setInput] = useState('')
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const { sendMessage, isSending, currentSession, createSession, setCurrentSession } = useChatStore()
  const { mentionPickerOpen, setMentionPickerOpen } = useUIStore()

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setInput(value)
    // Only allow @ mention if no agent is selected yet and current session has no agent
    if (value.endsWith('@') && !selectedAgent && !currentSession?.agentId) {
      setMentionPickerOpen(true)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleSend = async () => {
    if (!input.trim() || isSending) return

    let session = currentSession
    if (!session) {
      // Create a new session if none exists
      session = await createSession(selectedAgent?.id)
      setCurrentSession(session)
    }

    const content = input.trim()
    setInput('')
    setSelectedAgent(null)
    await sendMessage(content, selectedAgent?.id)
  }

  const handleAgentSelect = (agent: { id: string | number; name: string }) => {
    setSelectedAgent({ ...agent } as Agent)
    setMentionPickerOpen(false)
    // Remove the @ from input, don't show "@xxx" in the text
    setInput((prev) => prev.replace(/@$/, ''))
    inputRef.current?.focus()
  }

  const handleRemoveAgent = () => {
    setSelectedAgent(null)
  }

  return (
    <div className="p-4 border-t border-dark-border">
      {selectedAgent && (
        <div className="flex items-center gap-2 mb-2">
          <div className="flex items-center gap-1 px-2 py-1 bg-dark-surface rounded-full text-sm">
            <span>@{selectedAgent.name}</span>
            <button
              onClick={handleRemoveAgent}
              className="ml-1 w-4 h-4 flex items-center justify-center rounded-full hover:bg-dark-border"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="relative flex items-end gap-2">
        {mentionPickerOpen && (
          <AgentMentionPicker
            onSelect={handleAgentSelect}
            onClose={() => setMentionPickerOpen(false)}
          />
        )}

        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={!selectedAgent && !currentSession?.agentId ? "输入消息，@选择智能体..." : "输入消息..."}
          disabled={isSending}
          className="flex-1 px-4 py-3 bg-dark-surface border border-dark-border rounded-2xl text-base focus:outline-none focus:border-green-light disabled:opacity-50"
        />

        <button
          onClick={handleSend}
          disabled={!input.trim() || isSending}
          className="px-4 py-3 bg-green-primary hover:bg-green-light disabled:bg-dark-border disabled:cursor-not-allowed rounded-2xl font-medium transition-colors"
        >
          {isSending ? '...' : '发送'}
        </button>
      </div>
    </div>
  )
}