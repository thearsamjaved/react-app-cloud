import React, { useEffect, useState } from 'react';
import { Check, Trash2 } from 'lucide-react';
import {
  createTodo, deleteTodo, isSignedIn, listTodos, signIn, signOut, signUp, updateTodo,
} from './api.js';

const priorities = [[1, 'Low'], [2, 'Medium'], [3, 'High']];
const priorityName = (value) => priorities.find(([number]) => number === value)?.[1] ?? value;

function AccountForm({ notice, onSignedIn }) {
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState(notice);
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      if (creating) {
        await signUp(values);
        setCreating(false);
      }
      await signIn(values.email, values.password);
      onSignedIn();
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
    }
  }

  return (
    <form className="task-card account-form" onSubmit={submit}>
      <h3>{creating ? 'Create an account' : 'Sign in to see your tasks'}</h3>
      {creating && (
        <>
          <label>Full name<input name="fullName" autoComplete="name" maxLength={50} required /></label>
          <label>Username<input name="username" autoComplete="username" maxLength={50} required /></label>
        </>
      )}
      <label>Email<input name="email" type="email" autoComplete="email" maxLength={50} required /></label>
      <label>
        Password
        <input
          name="password"
          type="password"
          autoComplete={creating ? 'new-password' : 'current-password'}
          minLength={8}
          maxLength={256}
          required
        />
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions">
        <button className="button" disabled={busy}>{creating ? 'Create account' : 'Sign in'}</button>
        <button
          className="text-button"
          type="button"
          onClick={() => { setCreating(!creating); setError(''); }}
        >
          {creating ? 'I already have an account' : 'Create an account'}
        </button>
      </div>
    </form>
  );
}

function TaskList({ onFailure }) {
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
      if (failure.status === 401) onFailure();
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

export function Tasks() {
  const [signedIn, setSignedIn] = useState(isSignedIn);
  const [notice, setNotice] = useState('');

  function leave(message) {
    signOut();
    setNotice(message);
    setSignedIn(false);
  }

  return (
    <section className="tasks" aria-labelledby="tasks-heading">
      <div className="section-heading">
        <div>
          <h2 id="tasks-heading">Your tasks</h2>
          <p>Saved to your account</p>
        </div>
        {signedIn && <button className="text-button" type="button" onClick={() => leave('')}>Sign out</button>}
      </div>
      {signedIn
        ? <TaskList onFailure={() => leave('Your session has ended. Sign in again.')} />
        : <AccountForm notice={notice} onSignedIn={() => setSignedIn(true)} />}
    </section>
  );
}
