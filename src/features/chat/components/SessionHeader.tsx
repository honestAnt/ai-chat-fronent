import { useState } from 'react'
import { useChatStore } from '../stores/chatStore'
import { useAgentStore } from '../../agents/stores/agentStore'
import { useUIStore } from '../../../stores/uiStore'

export function SessionHeader() {
  const { currentSession, deleteSession, setCurrentSession, renameSession } = useChatStore()
  const { agents } = useAgentStore()
  const { toggleSidebar } = useUIStore()
  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState('')

  const agent = agents.find((a) => a.id === currentSession?.agentId)

  const handleDelete = async () => {
    if (!currentSession) return
    await deleteSession(currentSession.id)
    setCurrentSession(null)
  }

  const handleStartEdit = () => {
    if (!currentSession) return
    setEditName(currentSession.name || '')
    setIsEditing(true)
  }

  const handleSaveEdit = async () => {
    if (!currentSession || !editName.trim()) return
    await renameSession(currentSession.id, editName.trim())
    setIsEditing(false)
  }

  const handleCancelEdit = () => {
    setIsEditing(false)
    setEditName('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSaveEdit()
    } else if (e.key === 'Escape') {
      handleCancelEdit()
    }
  }

  return (
    <div className="flex items-center gap-3 p-4 border-b border-dark-border">
      <button onClick={toggleSidebar} className="p-2 hover:bg-dark-surface rounded-lg">
        ☰
      </button>
      <div className="flex-1">
        {isEditing ? (
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
              className="flex-1 px-2 py-1 bg-dark-surface border border-dark-border rounded text-sm focus:outline-none focus:border-green-light"
            />
            <button
              onClick={handleSaveEdit}
              className="p-1 text-green-500 hover:bg-dark-surface rounded"
              title="保存"
            >
              ✓
            </button>
            <button
              onClick={handleCancelEdit}
              className="p-1 text-gray-400 hover:bg-dark-surface rounded"
              title="取消"
            >
              ✕
            </button>
          </div>
        ) : (
          <div
            className="flex items-center gap-2 cursor-pointer group"
            onClick={handleStartEdit}
          >
            <div className="font-medium">{currentSession?.name || agent?.name || '新对话'}</div>
            <button
              className="p-1 opacity-0 group-hover:opacity-100 text-gray-400 hover:text-white transition-opacity"
              title="修改名称"
            >
              ✎
            </button>
          </div>
        )}
        {currentSession && !isEditing && (
          <div className="text-xs text-dark-textSecondary">会话 ID: {currentSession.id}</div>
        )}
      </div>
      {currentSession && !isEditing && (
        <button
          onClick={handleDelete}
          className="p-2 text-red-500 hover:bg-dark-surface rounded-lg"
          title="删除会话"
        >
          🗑️
        </button>
      )}
    </div>
  )
}