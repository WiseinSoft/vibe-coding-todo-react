import { useEffect, useState } from 'react'
import './App.css'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/todos'

function App() {
  const [todos, setTodos] = useState([])
  const [newTodoText, setNewTodoText] = useState('')
  const [editingTodoId, setEditingTodoId] = useState(null)
  const [editingText, setEditingText] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const fetchTodos = async () => {
    setLoading(true)
    setErrorMessage('')

    try {
      const response = await fetch(API_BASE_URL)
      if (!response.ok) {
        throw new Error('할 일 목록을 불러오지 못했습니다.')
      }

      const data = await response.json()
      setTodos(data)
    } catch (error) {
      setErrorMessage(error.message ?? '알 수 없는 오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTodos()
  }, [])

  const handleCreateTodo = async (event) => {
    event.preventDefault()
    const trimmedText = newTodoText.trim()
    if (!trimmedText) {
      return
    }

    setSubmitting(true)
    setErrorMessage('')

    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: trimmedText }),
      })

      if (!response.ok) {
        throw new Error('할 일 추가에 실패했습니다.')
      }

      const createdTodo = await response.json()
      setTodos((prevTodos) => [createdTodo, ...prevTodos])
      setNewTodoText('')
    } catch (error) {
      setErrorMessage(error.message ?? '알 수 없는 오류가 발생했습니다.')
    } finally {
      setSubmitting(false)
    }
  }

  const startEdit = (todo) => {
    setEditingTodoId(todo._id)
    setEditingText(todo.text)
  }

  const cancelEdit = () => {
    setEditingTodoId(null)
    setEditingText('')
  }

  const handleUpdateTodo = async (todoId) => {
    const trimmedText = editingText.trim()
    if (!trimmedText) {
      return
    }

    setSubmitting(true)
    setErrorMessage('')

    try {
      const response = await fetch(`${API_BASE_URL}/${todoId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: trimmedText }),
      })

      if (!response.ok) {
        throw new Error('할 일 수정에 실패했습니다.')
      }

      const updatedTodo = await response.json()
      setTodos((prevTodos) =>
        prevTodos.map((todo) => (todo._id === todoId ? updatedTodo : todo)),
      )
      cancelEdit()
    } catch (error) {
      setErrorMessage(error.message ?? '알 수 없는 오류가 발생했습니다.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteTodo = async (todoId) => {
    setSubmitting(true)
    setErrorMessage('')

    try {
      const response = await fetch(`${API_BASE_URL}/${todoId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('할 일 삭제에 실패했습니다.')
      }

      setTodos((prevTodos) => prevTodos.filter((todo) => todo._id !== todoId))

      if (editingTodoId === todoId) {
        cancelEdit()
      }
    } catch (error) {
      setErrorMessage(error.message ?? '알 수 없는 오류가 발생했습니다.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="todo-app">
      <h1>할 일 앱</h1>

      <form className="todo-form" onSubmit={handleCreateTodo}>
        <input
          type="text"
          value={newTodoText}
          onChange={(event) => setNewTodoText(event.target.value)}
          placeholder="할 일을 입력하세요"
          disabled={submitting}
        />
        <button type="submit" disabled={submitting || !newTodoText.trim()}>
          추가
        </button>
      </form>

      <div className="toolbar">
        <button type="button" onClick={fetchTodos} disabled={loading || submitting}>
          새로고침
        </button>
      </div>

      {errorMessage && <p className="error-message">{errorMessage}</p>}

      {loading ? (
        <p>불러오는 중...</p>
      ) : todos.length === 0 ? (
        <p>등록된 할 일이 없습니다.</p>
      ) : (
        <ul className="todo-list">
          {todos.map((todo) => {
            const isEditing = editingTodoId === todo._id
            return (
              <li key={todo._id} className="todo-item">
                {isEditing ? (
                  <input
                    type="text"
                    value={editingText}
                    onChange={(event) => setEditingText(event.target.value)}
                    disabled={submitting}
                  />
                ) : (
                  <span>{todo.text}</span>
                )}

                <div className="todo-actions">
                  {isEditing ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleUpdateTodo(todo._id)}
                        disabled={submitting || !editingText.trim()}
                      >
                        저장
                      </button>
                      <button type="button" onClick={cancelEdit} disabled={submitting}>
                        취소
                      </button>
                    </>
                  ) : (
                    <button type="button" onClick={() => startEdit(todo)} disabled={submitting}>
                      수정
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteTodo(todo._id)}
                    disabled={submitting}
                  >
                    삭제
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </main>
  )
}

export default App
