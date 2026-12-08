import { useEffect, useState } from 'react';

const API = 'http://localhost:3000';
const json = { 'Content-Type': 'application/json' };

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const response = await fetch(`${API}/tasks`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
      if (!Array.isArray(data)) throw new Error('The API returned an unexpected response.');
      setTasks(data);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault();
    await fetch(`${API}/tasks`, { method: 'POST', headers: json, body: JSON.stringify({ title }) });
    setTitle('');
    load();
  };

  const toggle = async (t) => {
    await fetch(`${API}/tasks/${t.id}`, {
      method: 'PUT', headers: json,
      body: JSON.stringify({ status: t.status === 'done' ? 'todo' : 'done' }),
    });
    load();
  };

  const remove = async (id) => {
    await fetch(`${API}/tasks/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div style={{ maxWidth: 500, margin: '40px auto' }}>
      <h1>Task Tracker</h1>
      {error && <p role="alert">Could not load tasks: {error}</p>}
      <form onSubmit={add}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New task" />
        <button>Add</button>
      </form>
      <ul>
        {tasks.map((t) => (
          <li key={t.id}>
            <span style={{ textDecoration: t.status === 'done' ? 'line-through' : 'none' }}>
              {t.title} ({t.owner})
            </span>{' '}
            <button onClick={() => toggle(t)}>✓</button>
            <button onClick={() => remove(t.id)}>✕</button>
          </li>
        ))}
      </ul>
    </div>
  );
}