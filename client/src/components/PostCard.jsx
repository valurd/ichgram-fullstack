import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';
import { formatDateTime } from '../utils/formatters';

export default function PostCard({ post, onDeleted }) {
  const { token, user } = useAuth();
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likesCount || 0);
  const [comments, setComments] = useState([]);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [loadingComments, setLoadingComments] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    api
      .get(`/api/likes/${post._id}`)
      .then((data) => {
        if (ignore) return;
        setLiked(data.some((item) => item.user?._id === user?._id));
        setLikesCount(data.length);
      })
      .catch(() => {
        if (!ignore) {
          setLikesCount(post.likesCount || 0);
        }
      });

    return () => {
      ignore = true;
    };
  }, [post._id, post.likesCount, user?._id]);

  const loadComments = async () => {
    setLoadingComments(true);
    try {
      const data = await api.get(`/api/comments/${post._id}`);
      setComments(data);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoadingComments(false);
    }
  };

  const toggleComments = async () => {
    const next = !commentsOpen;
    setCommentsOpen(next);
    if (next && comments.length === 0) {
      await loadComments();
    }
  };

  const handleToggleLike = async () => {
    setBusy(true);
    setError('');
    try {
      const data = await api.post(`/api/likes/${post._id}/toggle`, {}, { token });
      setLiked(data.liked);
      setLikesCount(data.likesCount);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const handleAddComment = async (event) => {
    event.preventDefault();
    if (!commentText.trim()) return;

    setBusy(true);
    setError('');
    try {
      const data = await api.post(
        `/api/comments/${post._id}`,
        { text: commentText },
        { token }
      );
      setComments((current) => [data.comment, ...current]);
      setCommentText('');
      setCommentsOpen(true);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    setBusy(true);
    setError('');
    try {
      await api.delete(`/api/comments/${commentId}`, { token });
      setComments((current) => current.filter((item) => item._id !== commentId));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDeletePost = async () => {
    const confirmed = window.confirm('Удалить пост?');
    if (!confirmed) return;

    setBusy(true);
    setError('');
    try {
      await api.delete(`/api/posts/${post._id}`, { token });
      onDeleted?.(post._id);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const canDeletePost = user?._id === post.author?._id;

  return (
    <article className="post-card card">
      <div className="post-card-header">
        <Link to={`/profile/${post.author?._id}`} className="inline-user">
          <Avatar user={post.author} size="sm" />
          <div>
            <strong>@{post.author?.username}</strong>
            <div className="muted small-text">{post.author?.fullName}</div>
          </div>
        </Link>
        <div className="post-card-actions-top">
          <span className="muted small-text">{formatDateTime(post.createdAt)}</span>
          {canDeletePost ? (
            <button className="text-button danger" onClick={handleDeletePost} disabled={busy}>
              Delete
            </button>
          ) : null}
        </div>
      </div>

      <div className="post-image-wrap">
        <img className="post-image" src={post.image} alt={post.caption || 'post'} />
      </div>

      <div className="post-card-body">
        <div className="post-toolbar">
          <button className={`icon-button ${liked ? 'liked' : ''}`} onClick={handleToggleLike} disabled={busy}>
            {liked ? '♥' : '♡'} {likesCount}
          </button>
          <button className="icon-button" onClick={toggleComments}>
            💬 {comments.length || post.commentsCount || 0}
          </button>
        </div>

        {post.caption ? <p className="post-caption">{post.caption}</p> : null}
        {error ? <p className="form-error">{error}</p> : null}

        {commentsOpen ? (
          <div className="comments-block">
            <form className="comment-form" onSubmit={handleAddComment}>
              <input
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                placeholder="Добавьте комментарий"
              />
              <button className="button button-primary" disabled={busy || !commentText.trim()}>
                Send
              </button>
            </form>

            {loadingComments ? (
              <p className="muted">Загрузка комментариев...</p>
            ) : comments.length ? (
              <div className="comment-list">
                {comments.map((comment) => {
                  const canDeleteComment =
                    user?._id === comment.user?._id || user?._id === post.author?._id;

                  return (
                    <div key={comment._id} className="comment-item">
                      <div>
                        <strong>@{comment.user?.username}</strong>
                        <p>{comment.text}</p>
                      </div>
                      {canDeleteComment ? (
                        <button
                          className="text-button"
                          onClick={() => handleDeleteComment(comment._id)}
                          disabled={busy}
                        >
                          ×
                        </button>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="muted">Комментариев пока нет.</p>
            )}
          </div>
        ) : null}
      </div>
    </article>
  );
}
