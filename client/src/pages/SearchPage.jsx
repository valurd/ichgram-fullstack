import { useEffect, useState } from 'react';
import UserCard from '../components/UserCard';
import EmptyState from '../components/EmptyState';
import { api } from '../services/api';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const timeoutId = setTimeout(async () => {
      if (!query.trim()) {
        setResults([]);
        setError('');
        return;
      }

      setLoading(true);
      setError('');
      try {
        const data = await fetch(
          `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/search/users?q=${encodeURIComponent(query)}`,
          { signal: controller.signal },
        );
        const json = await data.json();
        if (!data.ok) {
          throw new Error(json.message || 'Search failed');
        }
        setResults(json);
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message);
        }
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      controller.abort();
      clearTimeout(timeoutId);
    };
  }, [query]);

  return (
    <section className="page-section page-narrow">
      <div className="page-header">
        <div>
          <h1>Search users</h1>
          <p className="muted">Поиск по username или реальному имени</p>
        </div>
      </div>

      <div className="card form-card">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Введите имя или username"
        />
      </div>

      {loading ? <p className="muted">Ищем...</p> : null}
      {error ? <p className="form-error">{error}</p> : null}

      <div className="stack-list">
        {results.map((result) => (
          <UserCard key={result._id} user={result} />
        ))}
      </div>

      {!loading && !results.length && query.trim() ? (
        <EmptyState
          title="Ничего не найдено"
          description="Попробуйте другой запрос."
        />
      ) : null}
    </section>
  );
}
