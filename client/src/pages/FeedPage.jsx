import { useEffect, useState } from 'react';
import PostCard from '../components/PostCard';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { api } from '../services/api';

export default function FeedPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadPosts = async () => {
      try {
        const data = await api.get('/api/posts');
        setPosts(data);
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setLoading(false);
      }
    };

    loadPosts();
  }, []);

  if (loading) return <Loader label="Загружаем ленту..." />;
  if (error)
    return (
      <EmptyState title="Не удалось загрузить ленту" description={error} />
    );
  if (!posts.length) {
    return (
      <EmptyState
        title="Постов пока нет"
        description="Создайте первый пост на вкладке Create."
      />
    );
  }

  return (
    <section className="page-section page-narrow">
      <div className="page-header">
        <div>
          <h1>Home feed</h1>
          <p className="muted">Последние публикации всех пользователей</p>
        </div>
      </div>

      <div className="post-feed">
        {posts.map((post) => (
          <PostCard
            key={post._id}
            post={post}
            onDeleted={(postId) =>
              setPosts((current) =>
                current.filter((item) => item._id !== postId),
              )
            }
          />
        ))}
      </div>
    </section>
  );
}
