import { useState, useEffect, useCallback } from 'react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

async function fetchJSON(url, options = {}) {
  const res = await fetch(url, options);
  if (!res.ok) {

    let message;
    try {
      const body = await res.json();
      message = body.error || body.detail || JSON.stringify(body);
    } catch {
      message = `Server responded with ${res.status}`;
    }
    throw new Error(message);
  }
  return res.json();
}

export function useTodos() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const fetchTodos = useCallback(async () => {
    try {
      const data = await fetchJSON(`${API_URL}/todos/`);
      setTodos(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    fetchTodos().finally(() => setLoading(false));
  }, [fetchTodos]);

  const addTodo = useCallback(
    async (description) => {
      setSubmitting(true);
      setError(null);
      try {
        await fetchJSON(`${API_URL}/todos/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ description }),
        });
        await fetchTodos();
      } catch (err) {
        setError(err.message);
      } finally {
        setSubmitting(false);
      }
    },
    [fetchTodos],
  );

  const clearError = useCallback(() => setError(null), []);

  return { todos, loading, submitting, error, addTodo, clearError };
}
