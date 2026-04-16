import { useEffect, useMemo, useRef, useState } from 'react'

export default function TodoItem({ todo, onToggle, onDelete, onSave, busy }) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(todo.content)
  const inputRef = useRef(null)

  useEffect(() => {
    setDraft(todo.content)
  }, [todo.content])

  useEffect(() => {
    if (!isEditing) return
    inputRef.current?.focus()
    inputRef.current?.select?.()
  }, [isEditing])

  const canEdit = !busy
  const canMutate = !busy

  const trimmed = useMemo(() => draft.trim(), [draft])
  const canSave = canEdit && trimmed.length > 0 && trimmed !== todo.content

  async function handleSubmit(e) {
    e.preventDefault()
    if (!canSave) {
      setIsEditing(false)
      setDraft(todo.content)
      return
    }
    await onSave(todo._id, trimmed)
    setIsEditing(false)
  }

  return (
    <li className={`todo ${todo.completed ? 'completed' : ''}`}>
      <label className="checkbox">
        <input
          type="checkbox"
          checked={!!todo.completed}
          disabled={!canMutate}
          onChange={() => onToggle(todo._id, !todo.completed)}
        />
        <span className="sr-only">완료</span>
      </label>

      {isEditing ? (
        <form className="edit" onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            value={draft}
            disabled={!canEdit}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setIsEditing(false)
                setDraft(todo.content)
              }
            }}
            aria-label="할 일 수정"
          />
          <div className="row-actions">
            <button className="btn" type="submit" disabled={!canSave}>
              저장
            </button>
            <button
              className="btn ghost"
              type="button"
              disabled={!canEdit}
              onClick={() => {
                setIsEditing(false)
                setDraft(todo.content)
              }}
            >
              취소
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="content" title={todo.content}>
            {todo.content}
          </div>
          <div className="row-actions">
            <button className="btn ghost" type="button" disabled={!canEdit} onClick={() => setIsEditing(true)}>
              수정
            </button>
            <button className="btn danger ghost" type="button" disabled={!canMutate} onClick={() => onDelete(todo._id)}>
              삭제
            </button>
          </div>
        </>
      )}
    </li>
  )
}

