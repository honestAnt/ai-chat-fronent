import { useState } from 'react'

interface Task {
  name: string
  description: string
}

interface TaskConfirmModalProps {
  tasks: Task[]
  sessionId: string | number
  clientAgentId?: string | number
  onConfirm: () => void
  onCancel: () => void
}

export function TaskConfirmModal({ tasks, sessionId, clientAgentId, onConfirm, onCancel }: TaskConfirmModalProps) {
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set(tasks.map(t => t.name)))
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submittingIndex, setSubmittingIndex] = useState<number>(-1)

  const toggleTask = (name: string) => {
    const newSelected = new Set(selectedTasks)
    if (newSelected.has(name)) {
      newSelected.delete(name)
    } else {
      newSelected.add(name)
    }
    setSelectedTasks(newSelected)
  }

  const handleConfirm = async () => {
    const selectedTaskList = tasks.filter(t => selectedTasks.has(t.name))
    if (selectedTaskList.length === 0) {
      setError('请至少选择一个任务')
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      // Call API once per task
      for (let i = 0; i < selectedTaskList.length; i++) {
        const task = selectedTaskList[i]
        setSubmittingIndex(i)

        const res = await fetch(`/abioclaw/v1/chat-sessions/${sessionId}/tasks`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Tenant-Id': '1',
          },
          body: JSON.stringify({
            taskName: task.name,
            taskPrompt: task.description,
            clientAgentId: clientAgentId,
          }),
        })

        if (!res.ok) throw new Error(`API Error: ${res.status}`)

        const json = await res.json()
        if (json.code !== 0 && json.code !== 200) {
          throw new Error(json.message || `任务"${task.name}"保存失败`)
        }
      }

      setSubmittingIndex(-1)
      onConfirm()
    } catch (e) {
      setError(e instanceof Error ? e.message : '保存失败')
    } finally {
      setIsSubmitting(false)
      setSubmittingIndex(-1)
    }
  }

  const selectedCount = selectedTasks.size
  const totalCount = tasks.length

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onCancel} />
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-md mx-4 max-h-[80vh] flex flex-col">
        <div className="p-4 border-b">
          <h3 className="text-lg font-semibold text-gray-900">任务确认</h3>
          <p className="text-sm text-gray-500 mt-1">已选择 {selectedCount}/{totalCount} 个任务</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-3">
            {tasks.map((task, index) => (
              <label
                key={task.name}
                className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                  selectedTasks.has(task.name) ? 'border-green-500 bg-green-50' : 'hover:bg-gray-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedTasks.has(task.name)}
                  onChange={() => toggleTask(task.name)}
                  className="mt-1 w-4 h-4 text-green-primary rounded border-gray-300 focus:ring-green-primary"
                />
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{task.name}</div>
                  <div className="text-sm text-gray-500 mt-1">{task.description}</div>
                  {isSubmitting && submittingIndex === index && (
                    <div className="text-xs text-green-600 mt-1">提交中...</div>
                  )}
                </div>
              </label>
            ))}
          </div>

          {error && (
            <div className="mt-3 p-2 bg-red-50 text-red-600 text-sm rounded">
              {error}
            </div>
          )}
        </div>

        <div className="p-4 border-t flex justify-end gap-3">
          <button
            onClick={onCancel}
            disabled={isSubmitting}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          >
            取消
          </button>
          <button
            onClick={handleConfirm}
            disabled={isSubmitting || selectedCount === 0}
            className="px-4 py-2 bg-green-primary text-white rounded-lg hover:bg-green-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? '提交中...' : '确认'}
          </button>
        </div>
      </div>
    </div>
  )
}