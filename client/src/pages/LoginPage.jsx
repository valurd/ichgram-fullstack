import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const [form, setForm] = useState({ login: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/';

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(form);
      navigate(redirectTo, { replace: true });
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
        <p className="auth-subtitle">
          Войдите, чтобы смотреть посты, писать сообщения и управлять профилем.
        </p>

        <input
          value={form.login}
          onChange={(event) => setForm({ ...form, login: event.target.value })}
          placeholder="Email или username"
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
        />

        {error ? <p className="form-error">{error}</p> : null}

        <button
          className="button button-primary button-block"
          disabled={loading}
        >
          {loading ? 'Входим...' : 'Login'}
        </button>

        <p className="muted center-text">
          Нет аккаунта? <Link to="/register">Создать</Link>
        </p>
      </form>
    </div>
  );
}
