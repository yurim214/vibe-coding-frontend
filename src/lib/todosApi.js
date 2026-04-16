const DEFAULT_BASE_URL = ''
const DEFAULT_TODOS_PATH = '/api/todos'

function getBaseUrl() {
  const envBase = import.meta.env.VITE_API_BASE_URL
  return typeof envBase === 'string' ? envBase.trim().replace(/\/+$/, '') : ''
}

function getTodosPath() {
  const envPath = import.meta.env.VITE_TODOS_PATH
  if (typeof envPath === 'string' && envPath.trim()) return envPath.trim()
  return DEFAULT_TODOS_PATH
}

function buildUrl(pathname) {
  const baseUrl = getBaseUrl() || DEFAULT_BASE_URL
  const base = baseUrl ? `${baseUrl}` : ''
  return `${base}${pathname}`
}

async function request(pathname, options = {}) {
  const res = await fetch(buildUrl(pathname), {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
    ...options,
  })

  const isJson = res.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await res.json().catch(() => null) : null

  if (!res.ok) {
    const message = data?.message || `요청 실패 (HTTP ${res.status})`
    throw new Error(message)
  }

  return data
}

export async function fetchTodos() {
  const data = await request(getTodosPath(), { method: 'GET' })
  return data?.todos ?? []
}

export async function createTodo(content) {
  const data = await request(getTodosPath(), {
    method: 'POST',
    body: JSON.stringify({ content }),
  })
  return data?.todo
}

export async function updateTodo(id, patch) {
  const data = await request(`${getTodosPath()}/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  })
  return data?.todo
}

export async function deleteTodo(id) {
  await request(`${getTodosPath()}/${id}`, { method: 'DELETE' })
}

