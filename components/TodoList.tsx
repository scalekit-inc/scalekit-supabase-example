'use client';

import { useState } from 'react';
import { addTodo, toggleTodo, deleteTodo } from '@/app/actions';
import type { Database } from '@/lib/database.types';

type TodoRow = Database['public']['Tables']['todo']['Row'];

export function TodoList({ initialTodos }: { initialTodos: TodoRow[] }) {
  const [todos, setTodos] = useState(initialTodos);
  const [newTitle, setNewTitle] = useState('');
  const [error, setError] = useState('');

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    setError('');
    const result = await addTodo(title);
    if (result.error) {
      setError(result.error);
      return;
    }
    if (result.todo) {
      setTodos((prev) => [...prev, result.todo!]);
      setNewTitle('');
    }
  }

  async function handleToggle(id: number, isComplete: boolean) {
    const result = await toggleTodo(id, !isComplete);
    if (result.error) {
      setError(result.error);
      return;
    }
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, is_complete: result.isComplete ?? t.is_complete } : t))
    );
  }

  async function handleDelete(id: number) {
    const result = await deleteTodo(id);
    if (result.error) {
      setError(result.error);
      return;
    }
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <div>
      <form onSubmit={handleAdd} className="mb-6 flex gap-2">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="What to do?"
          className="flex-1 rounded border border-stone-300 px-3 py-2 focus:border-stone-600 focus:outline-none"
        />
        <button
          type="submit"
          className="rounded bg-stone-800 px-4 py-2 text-white hover:bg-stone-900"
        >
          Add
        </button>
      </form>
      {error && (
        <p className="mb-4 rounded bg-red-100 px-3 py-2 text-sm text-red-800">{error}</p>
      )}
      <ul className="space-y-1">
        {todos.length === 0 ? (
          <li className="rounded border border-stone-200 bg-white px-4 py-6 text-center text-stone-500">
            No todos yet. Add one above.
          </li>
        ) : (
          todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={() => handleToggle(todo.id, todo.is_complete)}
              onDelete={() => handleDelete(todo.id)}
            />
          ))
        )}
      </ul>
    </div>
  );
}

function TodoItem({
  todo,
  onToggle,
  onDelete,
}: {
  todo: TodoRow;
  onToggle: () => void;
  onDelete: () => void;
}) {
  return (
    <li className="flex items-center gap-3 rounded border border-stone-200 bg-white px-4 py-3">
      <input
        type="checkbox"
        checked={todo.is_complete}
        onChange={onToggle}
        className="h-4 w-4 rounded border-stone-400"
      />
      <span
        className={`flex-1 ${todo.is_complete ? 'text-stone-500 line-through' : ''}`}
      >
        {todo.title}
      </span>
      <button
        type="button"
        onClick={onDelete}
        className="rounded p-1 text-stone-400 hover:bg-stone-100 hover:text-red-600"
        aria-label="Delete"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
          <path
            fillRule="evenodd"
            d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 0010.076 19h3.848a2.75 2.75 0 002.652-2.018l.841-10.518.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 00-1.5.06l.3 7.5a.75.75 0 101.5-.06l-.3-7.5zm4.34.06a.75.75 0 10-1.5-.06l-.3 7.5a.75.75 0 101.5.06l.3-7.5z"
            clipRule="evenodd"
          />
        </svg>
      </button>
    </li>
  );
}
