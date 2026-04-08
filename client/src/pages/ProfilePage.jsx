import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Avatar from '../components/Avatar';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatCompactNumber } from '../utils/formatters';

export default function ProfilePage() {
  const { userId } = useParams();
  const { user, token } = useAuth();
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [posts, setPosts] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const isOwnProfile = user?._id === userId;
  const isFollowing = useMemo(
    () => followers.some((item) => item.follower?._id === user?._id),
    [followers, user?._id]
  );

  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      setError('');
      try {
        const [profileData, postsData, followersData, followingData] = await Promise.all([
          api.get(`/api/users/${userId}`),
          api.get(`/api/posts/user/${userId}`),
          api.get(`/api/follows/followers/${userId}`),
          api.get(`/api/follows/following/${userId}`),
        ]);

        setProfile(profileData.user);
        setStats(profileData.stats);
        setPosts(postsData);
        setFollowers(followersData);
        setFollowing(followingData);
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [userId]);

  const handleToggleFollow = async () => {
    setBusy(true);
    setError('');
    try {
      await api.post(`/api/follows/${userId}/toggle`, {}, { token });
      const followersData = await api.get(`/api/follows/followers/${userId}`);
      setFollowers(followersData);
      setStats((current) => ({
        ...current,
        followersCount: followersData.length,
      }));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loader label="Загружаем профиль..." />;
  if (error && !profile) return <EmptyState title="Профиль не найден" description={error} />;

  return (
    <section className="page-section">
      <div className="profile-card card">
        <div className="profile-card-main">
          <Avatar user={profile} size="xl" />
          <div className="profile-text">
            <div className="profile-top-row">
              <div>
                <h1>@{profile?.username}</h1>
                <p className="muted">{profile?.fullName}</p>
              </div>
              {isOwnProfile ? (
                <Link className="button button-secondary" to="/profile/edit">
                  Edit profile
                </Link>
              ) : (
                <button className="button button-primary" onClick={handleToggleFollow} disabled={busy}>
                  {isFollowing ? 'Unfollow' : 'Follow'}
                </button>
              )}
            </div>

            <div className="stats-row">
              <span><strong>{formatCompactNumber(stats?.postsCount)}</strong> posts</span>
              <span><strong>{formatCompactNumber(stats?.followersCount)}</strong> followers</span>
              <span><strong>{formatCompactNumber(stats?.followingCount)}</strong> following</span>
            </div>

            <p className="profile-bio">{profile?.bio || 'Биография пока не заполнена'}</p>
          </div>
        </div>

        <div className="profile-list-row">
          <div>
            <h3>Followers</h3>
            <p className="muted">{followers.slice(0, 5).map((item) => item.follower?.username).filter(Boolean).join(', ') || 'Пока пусто'}</p>
          </div>
          <div>
            <h3>Following</h3>
            <p className="muted">{following.slice(0, 5).map((item) => item.following?.username).filter(Boolean).join(', ') || 'Пока пусто'}</p>
          </div>
        </div>
      </div>

      {error ? <p className="form-error">{error}</p> : null}

      <div className="page-header compact-header">
        <div>
          <h2>Posts</h2>
          <p className="muted">Галерея пользователя</p>
        </div>
      </div>

      {posts.length ? (
        <div className="profile-post-grid">
          {posts.map((post) => (
            <div key={post._id} className="profile-post-tile card">
              <img src={post.image} alt={post.caption || 'post'} />
              <div className="profile-post-meta">
                <span>♥ {post.likesCount}</span>
                <span>💬 {post.commentsCount}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="Постов пока нет" description="Опубликуйте первый пост через Create" />
      )}
    </section>
  );
}
