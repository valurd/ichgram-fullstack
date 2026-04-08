import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import Avatar from '../components/Avatar';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDateTime } from '../utils/formatters';

export default function NotificationsPage() {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadNotifications = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get('/api/notifications', { token });
      setItems(data);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleReadAll = async () => {
    try {
      await api.patch('/api/notifications/read-all', {}, { token });
      setItems((current) => current.map((item) => ({ ...item, isRead: true })));
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  if (loading) return <Loader label="Получаем уведомления..." />;
  if (error && !items.length)
    return (
      <EmptyState
        title="Не удалось загрузить уведомления"
        description={error}
      />
    );

  return (
    <section className="page-section page-narrow">
      <div className="page-header">
        <div>
          <h1>Notifications</h1>
          <p className="muted">Лайки, комментарии, подписки и сообщения</p>
        </div>
        <button className="button button-secondary" onClick={handleReadAll}>
          Mark all as read
        </button>
      </div>

      {error ? <p className="form-error">{error}</p> : null}

      {items.length ? (
        <div className="stack-list">
          {items.map((item) => (
            <div
              key={item._id}
              className={`notification-item card ${item.isRead ? 'read' : 'unread'}`}
            >
              <Avatar user={item.sender} size="sm" />
              <div className="notification-body">
                <p>
                  <Link to={`/profile/${item.sender?._id}`}>
                    <strong>@{item.sender?.username}</strong>
                  </Link>{' '}
                  {item.text}
                </p>
                <span className="muted small-text">
                  {formatDateTime(item.createdAt)}
                </span>
              </div>
              {item.post?.image ? (
                <img
                  className="notification-thumb"
                  src={item.post.image}
                  alt="post"
                />
              ) : null}
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Уведомлений нет"
          description="Когда кто-то лайкнет пост, подпишется, напишет комментарий или сообщение, они появятся здесь"
        />
      )}
    </section>
  );
}
