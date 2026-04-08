import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { api } from '../services/api';

export default function ExplorePage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadPosts = async () => {
      try {
        const data = await api.get('/api/posts/explore');
        setPosts(data);
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setLoading(false);
      }
    };

    loadPosts();
  }, []);

  if (loading) return <Loader label="Собираем Explore..." />;
  if (error)
    return (
      <EmptyState title="Не удалось открыть Explore" description={error} />
    );

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <h1>Explore</h1>
          <p className="muted">Случайный набор постов</p>
        </div>
      </div>

      <div className="explore-grid">
        {posts.map((post) => (
          <Link
            key={post._id}
            to={`/profile/${post.author?._id}`}
            className="explore-item card"
          >
            <img src={post.image} alt={post.caption || 'explore'} />
            <div className="explore-overlay">
              <strong>@{post.author?.username}</strong>
              <span>{post.caption || 'Без подписи'}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
