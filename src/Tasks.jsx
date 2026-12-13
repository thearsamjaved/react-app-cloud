import React, { useEffect, useState } from 'react';
import { Check, Trash2 } from 'lucide-react';
import { createTodo, deleteTodo, listTodos, updateTodo } from './api.js';
import { Link } from './Link.jsx';

const priorities = [[1, 'Low'], [2, 'Medium'], [3, 'High']];
const priorityName = (value) => priorities.find(([number]) => number === value)?.[1] ?? value;

function TaskList({ onSessionEnd }) {
  const [todos, setTodos] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(action) {
    setBusy(true);
    setError('');
    try {
      await action();
      return true;
    } catch (failure) {
      if (failure.status === 401) onSessionEnd();
      else setError(failure.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  const load = () => run(async () => setTodos(await listTodos()));
  useEffect(() => { load(); }, []);

  async function add(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const { title, discription, priority } = Object.fromEntries(new FormData(form));
    const added = await run(async () => {
      const item = await createTodo({ title, discription, priority: Number(priority), completed: false });
      setTodos((current) => [...(current ?? []), item]);
    });
    if (added) form.reset();
  }

  const toggle = (todo) => run(async () => {
    const item = await updateTodo({ ...todo, completed: !todo.completed });
    setTodos((current) => current.map((other) => (other.id === item.id ? item : other)));
  });

  const remove = (id) => run(async () => {
    await deleteTodo(id);
    setTodos((current) => current.filter((todo) => todo.id !== id));
  });

  return (
    <>
      <form className="task-card task-form" onSubmit={add}>
        <label>Title<input name="title" maxLength={50} required /></label>
        <label>Description<input name="discription" maxLength={200} /></label>
        <label>
          Priority
          <select name="priority" defaultValue={2}>
            {priorities.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
          </select>
        </label>
        <button className="button" disabled={busy || !todos}>Add task</button>
      </form>

      {error && (
        <p className="form-error" role="alert">
          {error} {!todos && <button className="text-button" type="button" onClick={load}>Retry</button>}
        </p>
      )}
      {!todos && !error && <p className="empty" role="status">Loading tasks…</p>}
      {todos?.length === 0 && <p className="empty" role="status">No tasks yet. Add your first one above.</p>}
      {todos?.length > 0 && (
        <ul className="lesson-list" role="list">
          {todos.map((todo) => (
            <li className="lesson lesson-row" key={todo.id}>
              <label className="check-target">
                <input
                  type="checkbox"
                  checked={todo.completed}
                  disabled={busy}
                  onChange={() => toggle(todo)}
                  aria-label={`Complete ${todo.title}`}
                />
                <span className="checkbox-mark">
                  {todo.completed && <Check size={14} strokeWidth={2.8} aria-hidden="true" />}
                </span>
              </label>
              <div className="lesson-main">
                <span className={todo.completed ? 'task-title done' : 'task-title'}>{todo.title}</span>
                <div className="lesson-meta">
                  <span>{priorityName(todo.priority)} priority</span>
                  {todo.discription && <span className="meta-dot" aria-hidden="true" />}
                  <span className="task-description">{todo.discription}</span>
                </div>
              </div>
              <button
                className="icon-button"
                type="button"
                disabled={busy}
                onClick={() => remove(todo.id)}
                aria-label={`Delete ${todo.title}`}
              >
                <Trash2 size={17} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function Tasks({ signedIn, onSessionEnd }) {
  return (
    <section className="tasks" id="tasks" aria-labelledby="tasks-heading">
      <div className="section-heading">
        <div>
          <h2 id="tasks-heading">Your tasks</h2>
          <p>{signedIn ? 'Saved to your account' : 'Plan what to study next'}</p>
        </div>
      </div>
      {signedIn ? <TaskList onSessionEnd={onSessionEnd} /> : (
        <div className="task-card tasks-prompt">
          <div>
            <h3>Log in to manage your tasks</h3>
            <p>Your lesson progress works without an account.</p>
          </div>
          <div className="account-actions">
            <Link className="button secondary" to="/login">Log in</Link>
            <Link className="button" to="/signup">Sign up</Link>
          </div>
        </div>
      )}
    </section>
  );
}
