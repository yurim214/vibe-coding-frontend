import { useEffect, useMemo, useState } from 'react'
import './App.css'
import TodoItem from './components/TodoItem.jsx'
import { createTodo, deleteTodo, fetchTodos, updateTodo } from './lib/todosApi.js'

function App() {
  const [todos, setTodos] = useState([])
  const [newContent, setNewContent] = useState('')
  const [filter, setFilter] = useState('all') // all | active | completed
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    setError('')
    setLoading(true)
    try {
      const data = await fetchTodos()
      setTodos(Array.isArray(data) ? data : [])
    } catch (e) {
      setError(e?.message || '불러오기에 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const stats = useMemo(() => {
    const total = todos.length
    const completed = todos.filter((t) => t.completed).length
    return { total, completed, active: total - completed }
  }, [todos])

  const visibleTodos = useMemo(() => {
    if (filter === 'active') return todos.filter((t) => !t.completed)
    if (filter === 'completed') return todos.filter((t) => t.completed)
    return todos
  }, [todos, filter])

  async function handleCreate(e) {
    e.preventDefault()
    const content = newContent.trim()
    if (!content) return

    setSubmitting(true)
    setError('')
    try {
      const created = await createTodo(content)
      if (created?._id) {
        setTodos((prev) => [created, ...prev])
      } else {
        await load()
      }
      setNewContent('')
    } catch (e2) {
      setError(e2?.message || '추가에 실패했습니다.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleToggle(id, completed) {
    setBusyId(id)
    setError('')
    try {
      const updated = await updateTodo(id, { completed })
      if (updated?._id) {
        setTodos((prev) => prev.map((t) => (t._id === id ? updated : t)))
      } else {
        await load()
      }
    } catch (e) {
      setError(e?.message || '수정에 실패했습니다.')
    } finally {
      setBusyId(null)
    }
  }

  async function handleSave(id, content) {
    setBusyId(id)
    setError('')
    try {
      const updated = await updateTodo(id, { content })
      if (updated?._id) {
        setTodos((prev) => prev.map((t) => (t._id === id ? updated : t)))
      } else {
        await load()
      }
    } catch (e) {
      setError(e?.message || '수정에 실패했습니다.')
      throw e
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete(id) {
    setBusyId(id)
    setError('')
    try {
      await deleteTodo(id)
      setTodos((prev) => prev.filter((t) => t._id !== id))
    } catch (e) {
      setError(e?.message || '삭제에 실패했습니다.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="page">
      <header className="header">
        <div>
          <h1 className="title">Todo</h1>
          <p className="subtitle">추가 · 완료 · 수정 · 삭제</p>
        </div>
        <div className="pill">
          <span>전체 {stats.total}</span>
          <span>진행중 {stats.active}</span>
          <span>완료 {stats.completed}</span>
        </div>
      </header>

      <main className="card">
        <form className="create" onSubmit={handleCreate}>
          <input
            value={newContent}
            disabled={submitting}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="할 일을 입력하고 Enter"
            aria-label="할 일 추가"
          />
          <button className="btn" type="submit" disabled={submitting || !newContent.trim()}>
            추가
          </button>
        </form>

        <div className="toolbar">
          <div className="seg">
            <button className={`segbtn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')} type="button">
              전체
            </button>
            <button
              className={`segbtn ${filter === 'active' ? 'active' : ''}`}
              onClick={() => setFilter('active')}
              type="button"
            >
              진행중
            </button>
            <button
              className={`segbtn ${filter === 'completed' ? 'active' : ''}`}
              onClick={() => setFilter('completed')}
              type="button"
            >
              완료
            </button>
          </div>

          <button className="btn ghost" type="button" onClick={load} disabled={loading}>
            새로고침
          </button>
        </div>

        {error ? (
          <div className="alert" role="alert">
            {error}
          </div>
        ) : null}

        {loading ? (
          <div className="empty">불러오는 중…</div>
        ) : visibleTodos.length === 0 ? (
          <div className="empty">표시할 할 일이 없습니다.</div>
        ) : (
          <ul className="list">
            {visibleTodos.map((t) => (
              <TodoItem
                key={t._id}
                todo={t}
                busy={busyId === t._id}
                onToggle={handleToggle}
                onSave={handleSave}
                onDelete={handleDelete}
              />
            ))}
          </ul>
        )}
      </main>

      <footer className="footer">
        개발 중 API는 기본으로 <code>/api/todos</code>를 호출합니다. (Vite 프록시로 <code>localhost:5000</code>에 연결)
      </footer>
    </div>
  )
}

export default App
