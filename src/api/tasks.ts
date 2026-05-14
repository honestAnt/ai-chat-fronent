import JSONBig from 'json-bigint'

const BASE_URL = '/abioclaw/v1'

const headers = {
  'Content-Type': 'application/json',
  'X-Tenant-Id': '1',
}

const JSONBigInt = JSONBig({ storeAsString: true })

async function parseResponse<T>(response: Response): Promise<T> {
  const text = await response.text()
  try {
    return JSONBigInt.parse(text) as T
  } catch {
    return text as unknown as T
  }
}

export interface Task {
  id: string | number
  name: string
  description?: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  createdAt: string
}

export interface TaskListResponse {
  items: Task[]
  meta: {
    currentPage: number
    lastPage: number
    total: number
  }
}

export async function getTasks(sessionId: string | number, params?: {
  name?: string
  status?: string
}): Promise<TaskListResponse> {
  const searchParams = new URLSearchParams()
  if (params?.name) searchParams.set('name', params.name)
  if (params?.status) searchParams.set('status', params.status)
  const query = searchParams.toString() ? `?${searchParams.toString()}` : ''

  const res = await fetch(`${BASE_URL}/chat-sessions/${sessionId}/tasks${query}`, {
    method: 'GET',
    headers,
  })
  if (!res.ok) throw new Error(`API Error: ${res.status}`)

  const json = await parseResponse<{
    data?: Task[] | { items?: Task[]; content?: Task[]; totalElements?: number; totalPages?: number; page?: number; pageSize?: number }
    items?: Task[]
    content?: Task[]
  }>(res)

  let tasks: Task[] = []

  if (Array.isArray(json.data)) {
    // data is directly an array
    tasks = json.data
  } else if (json.data && typeof json.data === 'object') {
    const dataObj = json.data as any
    tasks = dataObj.items || dataObj.content || []
  } else if (Array.isArray(json.items)) {
    tasks = json.items
  } else if (Array.isArray(json.content)) {
    tasks = json.content
  }

  // Normalize status values
  tasks = tasks.map(task => ({
    ...task,
    status: normalizeStatus(task.status)
  }))

  return {
    items: tasks,
    meta: {
      currentPage: 1,
      lastPage: 1,
      total: tasks.length,
    }
  }
}

function normalizeStatus(status: string): 'pending' | 'running' | 'completed' | 'failed' {
  const statusMap: Record<string, 'pending' | 'running' | 'completed' | 'failed'> = {
    'PENDING': 'pending',
    'RUNNING': 'running',
    'COMPLETED': 'completed',
    'COMPLETE': 'completed',
    'SUCCESS': 'completed',
    'FAILED': 'failed',
    'FAIL': 'failed',
  }
  return statusMap[status?.toUpperCase()] || 'pending'
}