import { useEffect, useState } from 'react'
import { useChatStore } from '../stores/chatStore'
import { getTasks, Task } from '../../../api/tasks'

const statusConfig = {
  pending: { label: '待处理', color: 'text-yellow-500', bg: 'bg-yellow-50' },
  running: { label: '执行中', color: 'text-blue-500', bg: 'bg-blue-50' },
  completed: { label: '已完成', color: 'text-green-500', bg: 'bg-green-50' },
  failed: { label: '失败', color: 'text-red-500', bg: 'bg-red-50' },
}

export function TaskListPanel() {
  const { currentSession } = useChatStore()
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [filter, setFilter] = useState<string>('all')

  useEffect(() => {
    if (currentSession?.id) {
      loadTasks()
    }
  }, [currentSession?.id])

  const loadTasks = async () => {
    if (!currentSession?.id) return

    setIsLoading(true)
    try {
      const params: { status?: string } = {}
      if (filter !== 'all') {
        params.status = filter.toUpperCase()
      }
      const res = await getTasks(currentSession.id, params)
      setTasks(res.items || [])
    } catch (e) {
      console.error('Failed to load tasks:', e)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFilterChange = (newFilter: string) => {
    setFilter(newFilter)
    if (currentSession?.id) {
      setIsLoading(true)
      const params: { status?: string } = {}
      if (newFilter !== 'all') {
        params.status = newFilter.toUpperCase()
      }
      getTasks(currentSession.id, params)
        .then(res => setTasks(res.items || []))
        .catch(e => console.error('Failed to load tasks:', e))
        .finally(() => setIsLoading(false))
    }
  }

  const formatTime = (timeStr: string) => {
    try {
      const date = new Date(timeStr)
      return date.toLocaleString('zh-CN', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return timeStr
    }
  }

  const statusOptions = [
    { value: 'all', label: '全部' },
    { value: 'pending', label: '待处理' },
    { value: 'running', label: '执行中' },
    { value: 'completed', label: '已完成' },
    { value: 'failed', label: '失败' },
  ]

  if (!currentSession) {
    return null
  }

  return (
    <div className="w-96 border-l border-dark-border bg-dark-bg flex flex-col h-full">
      <div className="p-3 border-b border-dark-border">
        <h3 className="font-semibold text-sm">任务列表</h3>
      </div>

      <div className="p-2 border-b border-dark-border">
        <div className="flex gap-1 flex-wrap">
          {statusOptions.map(option => (
            <button
              key={option.value}
              onClick={() => handleFilterChange(option.value)}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                filter === option.value
                  ? 'bg-green-primary text-white'
                  : 'bg-dark-surface text-gray-400 hover:bg-dark-border'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="p-4 text-center text-gray-400 text-sm">加载中...</div>
        ) : tasks.length === 0 ? (
          <div className="p-4 text-center text-gray-400 text-sm">暂无任务</div>
        ) : (
          <table className="w-full text-xs">
            <thead className="bg-dark-surface sticky top-0">
              <tr className="text-left text-gray-400">
                <th className="px-3 py-2 font-medium">ID</th>
                <th className="px-3 py-2 font-medium">任务名称</th>
                <th className="px-3 py-2 font-medium">描述</th>
                <th className="px-3 py-2 font-medium">状态</th>
                <th className="px-3 py-2 font-medium">时间</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map(task => (
                <tr
                  key={task.id}
                  className="border-b border-dark-border hover:bg-dark-surface/50 transition-colors"
                >
                  <td className="px-3 py-2 text-gray-500 font-mono">{String(task.id).slice(-6)}</td>
                  <td className="px-3 py-2 text-white font-medium">{task.name}</td>
                  <td className="px-3 py-2 text-gray-400 max-w-48 truncate" title={task.description}>
                    {task.description}
                  </td>
                  <td className="px-3 py-2">
                    <span className={`px-2 py-0.5 rounded text-xs ${statusConfig[task.status].bg} ${statusConfig[task.status].color}`}>
                      {statusConfig[task.status].label}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-gray-500">{formatTime(task.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}