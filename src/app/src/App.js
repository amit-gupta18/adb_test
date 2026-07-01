import { useState } from 'react';
import { useTodos } from './useTodos';

export function App() {
  const { todos, loading, submitting, error, addTodo, clearError } = useTodos();
  const [description, setDescription] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!description.trim()) return;
    addTodo(description).then(() => setDescription(''));
  }

  return (
    <div className="App">
      <div>
        <h1>List of TODOs</h1>

        {error && (
          <div style={{ color: 'red', marginBottom: '10px' }}>
            <span>Error: {error}</span>{' '}
            <button type="button" onClick={clearError} style={{ marginLeft: '8px' }}>
              Dismiss
            </button>
          </div>
        )}

        {loading ? (
          <p>Loading…</p>
        ) : (
          <ul>
            {todos.map((todo) => (
              <li key={todo._id}>{todo.description}</li>
            ))}
          </ul>
        )}
      </div>
      <div>
        <h1>Create a ToDo</h1>
        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="todo">ToDo: </label>
            <input
              id="todo"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div style={{ marginTop: '5px' }}>
            <button disabled={submitting}>
              {submitting ? 'Adding…' : 'Add ToDo!'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default App;
