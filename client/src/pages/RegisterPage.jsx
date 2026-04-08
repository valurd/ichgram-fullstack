import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const [form, setForm] = useState({
    email: '',
    fullName: '',
    username: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await register(form);
      navigate('/', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <form className="auth-card card" onSubmit={handleSubmit}>
        <div className="brand center">ICHgram</div>
        <p className="auth-subtitle">Создайте аккаунт!</p>

        <input
          value={form.email}
          onChange={(event) => setForm({ ...form, email: event.target.value })}
          type="email"
          placeholder="Email"
          required
        />
        <input
          value={form.fullName}
          onChange={(event) =>
            setForm({ ...form, fullName: event.target.value })
          }
          placeholder="Full name"
          required
        />
        <input
          value={form.username}
          onChange={(event) =>
            setForm({ ...form, username: event.target.value })
          }
          placeholder="Username"
          required
        />
        <input
          value={form.password}
          onChange={(event) =>
            setForm({ ...form, password: event.target.value })
          }
          type="password"
          placeholder="Password"
          required
          minLength={6}
        />

        {error ? <p className="form-error">{error}</p> : null}

        <button
          className="button button-primary button-block"
          disabled={loading}
        >
          {loading ? 'Создаём аккаунт...' : 'Sign up'}
        </button>

        <p className="muted center-text">
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
      </form>
    </div>
  );
}
