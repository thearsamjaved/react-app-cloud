const tokenKey = 'cloudpath-token';

// In-memory copy keeps sign-in working when the browser blocks storage.
let token = null;
try {
  token = window.sessionStorage.getItem(tokenKey);
} catch { /* storage unavailable */ }

function setToken(value) {
  token = value;
  try {
    if (value) window.sessionStorage.setItem(tokenKey, value);
    else window.sessionStorage.removeItem(tokenKey);
  } catch { /* storage unavailable */ }
}

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function request(method, path, body) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'Could not reach the server. Try again.');
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = data?.detail;
    const message = Array.isArray(detail)
      ? detail.map(({ loc, msg }) => `${loc.at(-1)}: ${msg}`).join('. ')
      : detail?.message ?? detail;
    throw new ApiError(response.status, message || 'Something went wrong. Try again.');
  }
  return data;
}

export const isSignedIn = () => Boolean(token);
export const signOut = () => setToken(null);

export async function signIn(email, password) {
  setToken(null);
  const { access_token: accessToken } = await request('POST', '/auth/token', { email, password });
  setToken(accessToken);
}

export function signUp({ fullName, username, email, password }) {
  return request('POST', '/auth/signup', { fullName, username, email, hashedPassword: password, isActive: true });
}

const toBody = ({ title, discription, priority, completed }) => ({ title, discription, priority, completed });

// The backend returns todos in no fixed order.
export const listTodos = () => request('GET', '/').then((todos) => todos.sort((a, b) => a.id - b.id));
export const createTodo = (todo) => request('POST', '/create_todo', toBody(todo)).then(({ item }) => item);
export const updateTodo = (todo) => request('PUT', `/update_todo/${todo.id}`, toBody(todo)).then(({ item }) => item);
export const deleteTodo = (id) => request('DELETE', `/delete_todo/${id}`);
